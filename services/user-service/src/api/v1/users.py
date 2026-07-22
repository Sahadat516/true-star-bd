import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from src.application.dtos import UserResponseDTO, UpdateUserRequest
from src.application.service_interfaces import UserService
from src.api.dependencies import get_user_service, get_current_user, CurrentUser

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/me", response_model=UserResponseDTO)
def get_current_user_profile(
    current_user: CurrentUser = Depends(get_current_user),
    user_service: UserService = Depends(get_user_service)
):
    user = user_service.get_user_by_id(current_user.id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user

@router.patch("/me", response_model=UserResponseDTO)
def update_current_user_profile(
    request: UpdateUserRequest,
    current_user: CurrentUser = Depends(get_current_user),
    user_service: UserService = Depends(get_user_service)
):
    try:
        updated_user = user_service.update_user(current_user.id, request)
        return updated_user
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.get("/{user_id}", response_model=UserResponseDTO)
def get_user_by_id(
    user_id: uuid.UUID,
    current_user: CurrentUser = Depends(get_current_user),
    user_service: UserService = Depends(get_user_service)
):
    # RBAC: Admin can read any, Users can only read themselves
    if current_user.role != "admin" and current_user.id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions")
        
    user = user_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user

from fastapi import UploadFile, File
from src.application.dtos import MediaResponseDTO
from src.domain.media_entities import MediaType
from src.application.media_services import MediaService
from src.api.dependencies import get_media_service

@router.post("/me/avatar", response_model=MediaResponseDTO)
def upload_avatar(
    file: UploadFile = File(...),
    current_user: CurrentUser = Depends(get_current_user),
    media_service: MediaService = Depends(get_media_service)
):
    try:
        media = media_service.upload_media(
            owner_id=current_user.id,
            owner_type="user",
            media_type=MediaType.AVATAR,
            file_stream=file.file,
            original_filename=file.filename,
            content_type=file.content_type
        )
        return MediaResponseDTO.model_validate(media)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.delete("/me/avatar", status_code=status.HTTP_204_NO_CONTENT)
def delete_avatar(
    current_user: CurrentUser = Depends(get_current_user),
    media_service: MediaService = Depends(get_media_service)
):
    media_service.delete_media(current_user.id, MediaType.AVATAR)

@router.post("/me/cover", response_model=MediaResponseDTO)
def upload_cover(
    file: UploadFile = File(...),
    current_user: CurrentUser = Depends(get_current_user),
    media_service: MediaService = Depends(get_media_service)
):
    try:
        media = media_service.upload_media(
            owner_id=current_user.id,
            owner_type="user",
            media_type=MediaType.COVER_IMAGE,
            file_stream=file.file,
            original_filename=file.filename,
            content_type=file.content_type
        )
        return MediaResponseDTO.model_validate(media)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.delete("/me/cover", status_code=status.HTTP_204_NO_CONTENT)
def delete_cover(
    current_user: CurrentUser = Depends(get_current_user),
    media_service: MediaService = Depends(get_media_service)
):
    media_service.delete_media(current_user.id, MediaType.COVER_IMAGE)
