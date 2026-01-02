def test_read_restaurants(client):
    response = client.get("/restaurants")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

# Note: Creating restaurants requires admin privileges. 
# We need to create an admin user and get a token first.
def get_admin_token(client):
    # Register admin
    client.post(
        "/auth/register",
        json={"email": "admin@example.com", "password": "adminpass", "name": "Admin User"},
    )
    # Manually set is_admin=True in DB is hard via API without a backdoor or direct DB access in test.
    # But since we share the DB session in conftest, we can do it.
    from .. import models
    from .conftest import TestingSessionLocal
    db = TestingSessionLocal()
    user = db.query(models.User).filter(models.User.email == "admin@example.com").first()
    if user:
        user.is_admin = True
        db.commit()
    db.close()

    # Login
    response = client.post(
        "/auth/token",
        data={"username": "admin@example.com", "password": "adminpass"},
    )
    return response.json()["access_token"]

def test_create_restaurant(client):
    token = get_admin_token(client)
    response = client.post(
        "/restaurants",
        json={"name": "Test Rest", "description": "Tasty", "location": "Test Loc"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Rest"
    assert "id" in data
