def test_get_current_user_profile(client, test_user):
    response = client.get("/api/v1/users/me")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == str(test_user.id)
    assert data["username"] == "testuser"
    assert data["profile"]["display_name"] == "Test User"

def test_update_current_user_profile(client, test_user):
    payload = {
        "profile": {
            "display_name": "Updated Name"
        }
    }
    response = client.patch("/api/v1/users/me", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["profile"]["display_name"] == "Updated Name"

def test_update_user_profile_validation_error(client, test_user):
    payload = {
        "profile": {
            "display_name": "A" # min length is 2
        }
    }
    response = client.patch("/api/v1/users/me", json=payload)
    assert response.status_code == 422 # Unprocessable Entity (Pydantic validation)

def test_get_user_by_id_self(client, test_user):
    response = client.get(f"/api/v1/users/{str(test_user.id)}")
    assert response.status_code == 200
    assert response.json()["username"] == "testuser"

def test_get_user_by_id_forbidden_for_other_user(client, test_user):
    import uuid
    other_id = uuid.uuid4()
    response = client.get(f"/api/v1/users/{str(other_id)}")
    assert response.status_code == 403 # RBAC forbids reading other users' profile without admin role
