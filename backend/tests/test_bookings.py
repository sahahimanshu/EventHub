
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database import get_db
from app.models import User


client = TestClient(app)


def create_user(email, role="user"):
    password = "Password123!"

    response = client.post(
        "/api/auth/register",
        json={
            "name": "Booking Test User",
            "email": email,
            "password": password
        }
    )

    assert response.status_code == 201

    if role == "admin":
        generator = app.dependency_overrides[get_db]()
        db = next(generator)

        try:
            user = db.query(User).filter(
                User.email == email
            ).first()

            user.role = "admin"
            db.commit()

        finally:
            generator.close()

    response = client.post(
        "/api/auth/login",
        json={
            "email": email,
            "password": password
        }
    )

    assert response.status_code == 200

    token = response.json()["access_token"]

    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers():
    return create_user(
        "admin@example.com",
        role="admin"
    )


@pytest.fixture
def user_headers():
    return create_user("user@example.com")


@pytest.fixture
def other_user_headers():
    return create_user("other@example.com")


def create_event(headers, seats=100, past=False):
    if past:
        date = datetime.now(timezone.utc) - timedelta(
            days=2
        )
    else:
        date = datetime.now(timezone.utc) + timedelta(
            days=30
        )

    response = client.post(
        "/api/events",
        headers=headers,
        json={
            "event_code": "BOOK001",
            "name": "Technology Conference",
            "venue": "Bhubaneswar",
            "category": "Technology",
            "date_time": date.isoformat(),
            "ticket_price": 500,
            "seats_available": seats
        }
    )

    assert response.status_code == 201

    return response.json()


def book_tickets(event_id, headers, tickets=2):
    response = client.post(
        f"/api/events/{event_id}/book",
        headers=headers,
        json={"tickets": tickets}
    )

    assert response.status_code == 201

    return response.json()


def get_available_seats(headers, event_id):
    response = client.get(
        "/api/events",
        headers=headers
    )

    assert response.status_code == 200

    for event in response.json():
        if event["id"] == event_id:
            return event["seats_available"]

    raise AssertionError("Event not found")


def test_successful_booking(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers
    )

    assert booking["event_id"] == event["id"]
    assert booking["tickets"] == 2
    assert float(booking["total_price"]) == 1000
    assert booking["status"] == "confirmed"
    assert "id" in booking
    assert "booked_at" in booking


def test_booking_reduces_available_seats(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    book_tickets(
        event["id"], user_headers, tickets=5
    )

    assert get_available_seats(
        user_headers, event["id"]
    ) == 95


@pytest.mark.parametrize(
    "tickets", [0, -2, 1.5, True, "2"]
)
def test_invalid_ticket_quantity(
    admin_headers, user_headers, tickets
):
    event = create_event(admin_headers)

    response = client.post(
        f"/api/events/{event['id']}/book",
        headers=user_headers,
        json={"tickets": tickets}
    )

    assert response.status_code == 422

    assert get_available_seats(
        user_headers, event["id"]
    ) == 100


def test_booking_more_than_available_seats(
    admin_headers, user_headers
):
    event = create_event(
        admin_headers, seats=5
    )

    response = client.post(
        f"/api/events/{event['id']}/book",
        headers=user_headers,
        json={"tickets": 10}
    )

    assert response.status_code == 400

    assert get_available_seats(
        user_headers, event["id"]
    ) == 5


def test_booking_sold_out_event(
    admin_headers, user_headers
):
    event = create_event(
        admin_headers, seats=0
    )

    response = client.post(
        f"/api/events/{event['id']}/book",
        headers=user_headers,
        json={"tickets": 1}
    )

    assert response.status_code == 400


def test_cannot_book_past_event(
    admin_headers, user_headers
):
    event = create_event(
        admin_headers, past=True
    )

    response = client.post(
        f"/api/events/{event['id']}/book",
        headers=user_headers,
        json={"tickets": 2}
    )

    assert response.status_code == 400


def test_booking_nonexistent_event(user_headers):
    response = client.post(
        "/api/events/99999/book",
        headers=user_headers,
        json={"tickets": 2}
    )

    assert response.status_code == 404


def test_booking_requires_authentication(
    admin_headers
):
    event = create_event(admin_headers)

    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2}
    )

    assert response.status_code == 401


def test_get_my_bookings(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers
    )

    response = client.get(
        "/api/bookings/me",
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == booking["id"]


def test_users_only_see_own_bookings(
    admin_headers,
    user_headers,
    other_user_headers
):
    event = create_event(admin_headers)

    book_tickets(
        event["id"], user_headers
    )

    response = client.get(
        "/api/bookings/me",
        headers=other_user_headers
    )

    assert response.status_code == 200
    assert response.json() == []


def test_booking_history_requires_authentication():
    response = client.get("/api/bookings/me")

    assert response.status_code == 401


def test_cancel_booking(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers
    )

    response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=user_headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"


def test_cancellation_restores_seats(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers, tickets=5
    )

    assert get_available_seats(
        user_headers, event["id"]
    ) == 95

    response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=user_headers
    )

    assert response.status_code == 200

    assert get_available_seats(
        user_headers, event["id"]
    ) == 100


def test_cannot_cancel_booking_twice(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers
    )

    url = f"/api/bookings/{booking['id']}/cancel"

    response = client.post(
        url, headers=user_headers
    )

    assert response.status_code == 200

    response = client.post(
        url, headers=user_headers
    )

    assert response.status_code == 400

    assert get_available_seats(
        user_headers, event["id"]
    ) == 100


def test_cannot_cancel_another_users_booking(
    admin_headers,
    user_headers,
    other_user_headers
):
    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers
    )

    response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=other_user_headers
    )

    assert response.status_code == 403


def test_cancel_nonexistent_booking(user_headers):
    response = client.post(
        "/api/bookings/99999/cancel",
        headers=user_headers
    )

    assert response.status_code == 404


def test_cannot_cancel_after_event_starts(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers
    )

    updated_event = {
        key: value
        for key, value in event.items()
        if key != "id"
    }

    updated_event["seats_available"] = 98

    updated_event["date_time"] = (
        datetime.now(timezone.utc)
        - timedelta(days=1)
    ).isoformat()

    response = client.put(
        f"/api/events/{event['id']}",
        headers=admin_headers,
        json=updated_event
    )

    assert response.status_code == 200

    response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=user_headers
    )

    assert response.status_code == 400


def test_booking_price_remains_unchanged(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    book_tickets(
        event["id"], user_headers, tickets=2
    )

    updated_event = {
        key: value
        for key, value in event.items()
        if key != "id"
    }

    updated_event["ticket_price"] = 800
    updated_event["seats_available"] = 98

    response = client.put(
        f"/api/events/{event['id']}",
        headers=admin_headers,
        json=updated_event
    )

    assert response.status_code == 200

    response = client.get(
        "/api/bookings/me",
        headers=user_headers
    )

    assert response.status_code == 200

    assert float(
        response.json()[0]["total_price"]
    ) == 1000

def test_cannot_delete_event_with_bookings(
    admin_headers, user_headers
):
    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers
    )

    response = client.delete(
        f"/api/events/{event['id']}",
        headers=admin_headers
    )

    assert response.status_code == 409

    response = client.get(
        "/api/bookings/me",
        headers=user_headers
    )

    assert response.status_code == 200
    assert response.json()[0]["id"] == booking["id"]


def test_concurrent_bookings_prevent_overselling(
    admin_headers,
    user_headers,
    other_user_headers
):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Barrier

    event = create_event(admin_headers, seats=5)

    barrier = Barrier(2)

    def make_booking(headers):
        barrier.wait(timeout=10)

        return client.post(
            f"/api/events/{event['id']}/book",
            headers=headers,
            json={"tickets": 4}
        )

    with ThreadPoolExecutor(max_workers=2) as executor:
        first = executor.submit(
            make_booking, user_headers
        )

        second = executor.submit(
            make_booking, other_user_headers
        )

        responses = [
            first.result(),
            second.result()
        ]

    statuses = sorted(
        response.status_code
        for response in responses
    )

    assert statuses == [201, 400]

    assert get_available_seats(
        user_headers, event["id"]
    ) == 1


def test_concurrent_cancellation_restores_seats_once(
    admin_headers, user_headers
):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Barrier

    event = create_event(admin_headers)

    booking = book_tickets(
        event["id"], user_headers, tickets=5
    )

    barrier = Barrier(2)

    def cancel():
        barrier.wait(timeout=10)

        return client.post(
            f"/api/bookings/{booking['id']}/cancel",
            headers=user_headers
        )

    with ThreadPoolExecutor(max_workers=2) as executor:
        first = executor.submit(cancel)
        second = executor.submit(cancel)

        responses = [
            first.result(),
            second.result()
        ]

    statuses = sorted(
        response.status_code
        for response in responses
    )

    assert statuses == [200, 400]

    assert get_available_seats(
        user_headers, event["id"]
    ) == 100


def test_database_foreign_keys_enabled():
    from sqlalchemy import text

    generator = app.dependency_overrides[get_db]()
    db = next(generator)

    try:
        enabled = db.execute(
            text("PRAGMA foreign_keys")
        ).scalar()

        assert enabled == 1

    finally:
        generator.close()

def test_stale_admin_update_cannot_restore_booked_seats(
    admin_headers, user_headers
):
    event = create_event(
        admin_headers, seats=100
    )

    # Admin has an older copy of the event
    old_event_data = {
        key: value
        for key, value in event.items()
        if key != "id"
    }

    # User books five tickets
    book_tickets(
        event["id"],
        user_headers,
        tickets=5
    )

    assert get_available_seats(
        user_headers, event["id"]
    ) == 95

    # Admin submits outdated event information
    old_event_data["name"] = "Updated Conference"

    response = client.put(
        f"/api/events/{event['id']}",
        headers=admin_headers,
        json=old_event_data
    )

    assert response.status_code == 409

    # Booked seats must not be restored
    assert get_available_seats(
        user_headers, event["id"]
    ) == 95
