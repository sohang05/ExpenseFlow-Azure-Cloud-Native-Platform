from fastapi.testclient import TestClient
from server import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/api/")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"