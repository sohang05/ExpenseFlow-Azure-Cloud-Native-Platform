def test_admin_login():

    response = client.post(
        "/api/auth/login",
        json={
            "email": "admin@expenseflow.com",
            "password": "Admin@123"
        }
    )

    assert response.status_code == 200
    assert "access_token" in response.json()