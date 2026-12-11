
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def register_and_login():
    user = {
        "name": "Test User",
        "email": "auth@example.com",
        "password": "Password123!"
    }

    response = client.post(
        "/api/auth/register",
        json=user
    )
    assert response.status_code == 201

    response = client.post(
        "/api/auth/login",
        json={
            "email": user["email"],
            "password": user["password"]
        }
    )
    assert response.status_code == 200

    return response.json()["access_token"]


def test_access_without_token():
    response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_access_with_invalid_token():
    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": "Bearer invalid-token"
        }
    )

    assert response.status_code == 401


def test_access_with_valid_token():
    token = register_and_login()

    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 200
    assert response.json()["email"] == "auth@example.com"
    assert response.json()["role"] == "user"


def test_user_cannot_access_admin_endpoint():
    token = register_and_login()

    response = client.get(
        "/api/auth/admin-check",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 403


def test_registration_cannot_create_admin():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Unauthorized Admin",
            "email": "fakeadmin@example.com",
            "password": "Password123!",
            "role": "admin"
        }
    )

    assert response.status_code == 201
    assert response.json()["role"] == "user"
def test_expired_token():
    import jwt
    from datetime import datetime, timedelta, timezone
    from app.security import SECRET_KEY, ALGORITHM

    token = jwt.encode(
        {
            "sub": "1",
            "exp": datetime.now(timezone.utc)
            - timedelta(minutes=5)
        },
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 401


def test_admin_can_access_admin_endpoint():
    from app.database import get_db
    from app.models import User

    token = register_and_login()

    db_generator = app.dependency_overrides[get_db]()
    db = next(db_generator)

    try:
        user = db.query(User).filter(
            User.email == "auth@example.com"
        ).first()

        user.role = "admin"
        db.commit()
    finally:
        db_generator.close()

    response = client.get(
        "/api/auth/admin-check",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["role"] == "admin"