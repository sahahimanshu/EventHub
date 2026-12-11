from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_register_user():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "Password123!"
        }
    )

    assert response.status_code == 201
    assert response.json()["email"] == "test@example.com"
    assert "password" not in response.json()
    assert "password_hash" not in response.json()


def test_register_duplicate_email():
    user = {
        "name": "Duplicate User",
        "email": "duplicate@example.com",
        "password": "Password123!"
    }

    client.post("/api/auth/register", json=user)
    response = client.post("/api/auth/register", json=user)

    assert response.status_code == 400


def test_login_user():
    user = {
        "name": "Login User",
        "email": "login@example.com",
        "password": "Password123!"
    }

    client.post("/api/auth/register", json=user)

    response = client.post(
        "/api/auth/login",
        json={
            "email": user["email"],
            "password": user["password"]
        }
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"


def test_login_wrong_password():
    client.post(
        "/api/auth/register",
        json={
            "name": "Wrong Password User",
            "email": "wrong@example.com",
            "password": "Password123!"
        }
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "wrong@example.com",
            "password": "WrongPassword"
        }
    )

    assert response.status_code == 401