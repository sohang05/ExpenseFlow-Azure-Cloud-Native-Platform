from fastapi.testclient import TestClient
from server import app

client = TestClient(app)

def test_invalid_login():
    response = client.post(
        "/api/auth/login",
        json={
            "email": "invalid@test.com",
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 401