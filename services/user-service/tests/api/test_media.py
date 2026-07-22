import pytest
import io
from PIL import Image

def create_test_image(format="JPEG", size=(100, 100), color="red"):
    file_obj = io.BytesIO()
    image = Image.new("RGB", size, color)
    image.save(file_obj, format=format)
    file_obj.seek(0)
    return file_obj

def test_upload_avatar_success(client, test_user):
    img = create_test_image()
    response = client.post(
        "/api/v1/users/me/avatar",
        files={"file": ("avatar.jpg", img, "image/jpeg")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["media_type"] == "avatar"
    assert data["public_url"].endswith(".jpg")

def test_upload_cover_success(client, test_user):
    img = create_test_image(format="PNG", color="blue")
    response = client.post(
        "/api/v1/users/me/cover",
        files={"file": ("cover.png", img, "image/png")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["media_type"] == "cover_image"
    assert data["public_url"].endswith(".png")

def test_upload_avatar_invalid_mime_type(client, test_user):
    response = client.post(
        "/api/v1/users/me/avatar",
        files={"file": ("script.sh", b"echo 'hack'", "text/plain")}
    )
    assert response.status_code == 400
    assert "Invalid MIME type" in response.json()["detail"]

def test_upload_avatar_corrupted_image(client, test_user):
    response = client.post(
        "/api/v1/users/me/avatar",
        files={"file": ("fake.jpg", b"not an image", "image/jpeg")}
    )
    assert response.status_code == 400
    assert "Corrupted image" in response.json()["detail"]

def test_delete_avatar(client, test_user):
    response = client.delete("/api/v1/users/me/avatar")
    assert response.status_code == 204
