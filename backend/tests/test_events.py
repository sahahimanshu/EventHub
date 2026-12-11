
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database import get_db
from app.models import User


client = TestClient(app)


def create_user_token(email, role="user"):
    password = "Password123!"

    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": email,
            "password": password
        }
    )

    assert response.status_code == 201

    if role == "admin":
        db_generator = app.dependency_overrides[get_db]()
        db = next(db_generator)

        try:
            user = db.query(User).filter(
                User.email == email
            ).first()

            user.role = "admin"
            db.commit()
        finally:
            db_generator.close()

    response = client.post(
        "/api/auth/login",
        json={
            "email": email,
            "password": password
        }
    )

    assert response.status_code == 200

    return response.json()["access_token"]


@pytest.fixture
def admin_headers():
    token = create_user_token(
        "admin@example.com",
        role="admin"
    )

    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def user_headers():
    token = create_user_token("user@example.com")

    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def event_data():
    future_date = datetime.now(timezone.utc) + timedelta(
        days=30
    )

    return {
        "event_code": "EVT001",
        "name": "Music Concert",
        "venue": "Bhubaneswar",
        "category": "concert",
        "date_time": future_date.isoformat(),
        "ticket_price": 500,
        "seats_available": 100
    }


def create_event(headers, data):
    response = client.post(
        "/api/events",
        json=data,
        headers=headers
    )

    assert response.status_code == 201

    return response.json()


def test_admin_can_create_event(
    admin_headers, event_data
):
    event = create_event(admin_headers, event_data)

    assert event["event_code"] == "EVT001"
    assert event["name"] == "Music Concert"
    assert event["seats_available"] == 100
    assert "id" in event


def test_user_cannot_create_event(
    user_headers, event_data
):
    response = client.post(
        "/api/events",
        json=event_data,
        headers=user_headers
    )

    assert response.status_code == 403


def test_duplicate_event_code(
    admin_headers, event_data
):
    create_event(admin_headers, event_data)

    response = client.post(
        "/api/events",
        json=event_data,
        headers=admin_headers
    )

    assert response.status_code == 400


def test_get_upcoming_events(
    admin_headers, user_headers, event_data
):
    create_event(admin_headers, event_data)

    response = client.get(
        "/api/events",
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_events_require_authentication():
    response = client.get("/api/events")

    assert response.status_code == 401


def test_past_events_not_listed(
    admin_headers, user_headers, event_data
):
    create_event(admin_headers, event_data)

    past_event = {
        **event_data,
        "event_code": "PAST001",
        "date_time": (
            datetime.now(timezone.utc)
            - timedelta(days=2)
        ).isoformat()
    }

    create_event(admin_headers, past_event)

    response = client.get(
        "/api/events",
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT001"


def test_admin_can_update_event(
    admin_headers, event_data
):
    event = create_event(admin_headers, event_data)

    updated_data = {
        **event_data,
        "name": "Updated Music Concert",
        "ticket_price": 750
    }

    response = client.put(
        f"/api/events/{event['id']}",
        json=updated_data,
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Music Concert"
    assert float(response.json()["ticket_price"]) == 750


def test_admin_cannot_update_to_duplicate_code(
    admin_headers, event_data
):
    create_event(admin_headers, event_data)

    second_data = {
        **event_data,
        "event_code": "EVT002"
    }

    second_event = create_event(
        admin_headers, second_data
    )

    response = client.put(
        f"/api/events/{second_event['id']}",
        json=event_data,
        headers=admin_headers
    )

    assert response.status_code == 400


def test_admin_can_delete_event(
    admin_headers, event_data
):
    event = create_event(admin_headers, event_data)

    response = client.delete(
        f"/api/events/{event['id']}",
        headers=admin_headers
    )

    assert response.status_code == 204

    response = client.get(
        "/api/events",
        headers=admin_headers
    )

    assert response.json() == []


@pytest.mark.parametrize(
    "filters",
    [
        {"name": "Music"},
        {"venue": "Bhubaneswar"},
        {"category": "concert"},
        {"min_price": 100, "max_price": 600}
    ]
)
def test_search_events(
    admin_headers,
    user_headers,
    event_data,
    filters
):
    create_event(admin_headers, event_data)

    response = client.get(
        "/api/events/search",
        params=filters,
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT001"


def test_search_by_date_range(
    admin_headers, user_headers, event_data
):
    create_event(admin_headers, event_data)

    now = datetime.now(timezone.utc)

    response = client.get(
        "/api/events/search",
        params={
            "start_date": now.isoformat(),
            "end_date": (
                now + timedelta(days=60)
            ).isoformat()
        },
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_search_no_matching_events(
    admin_headers, user_headers, event_data
):
    create_event(admin_headers, event_data)

    response = client.get(
        "/api/events/search",
        params={"name": "Nonexistent Event"},
        headers=user_headers
    )

    assert response.status_code == 200
    assert response.json() == []


def test_admin_can_add_seats(
    admin_headers, event_data
):
    event = create_event(admin_headers, event_data)

    response = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 50},
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 150


@pytest.mark.parametrize("seats", [0, -10, 1.5])
def test_invalid_seat_count(
    admin_headers, event_data, seats
):
    event = create_event(admin_headers, event_data)

    response = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": seats},
        headers=admin_headers
    )

    assert response.status_code == 422

    response = client.get(
        "/api/events",
        headers=admin_headers
    )

    assert response.json()[0]["seats_available"] == 100


def test_user_cannot_add_seats(
    admin_headers, user_headers, event_data
):
    event = create_event(admin_headers, event_data)

    response = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 50},
        headers=user_headers
    )

    assert response.status_code == 403
