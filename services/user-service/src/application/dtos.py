import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, constr

class UserProfileDTO(BaseModel):
    display_name: str = Field(..., min_length=2, max_length=100)
    biography: Optional[str] = Field(None, max_length=500)

class UserSettingsDTO(BaseModel):
    timezone: str = Field(..., max_length=50)
    locale: str = Field(..., max_length=10)

class UserPreferencesDTO(BaseModel):
    currency: str = Field(..., max_length=3)
    marketing_opt_in: bool

class UserResponseDTO(BaseModel):
    id: uuid.UUID
    username: str
    email: str
    is_active: bool
    profile: Optional[UserProfileDTO] = None
    settings: Optional[UserSettingsDTO] = None
    preferences: Optional[UserPreferencesDTO] = None

    model_config = ConfigDict(from_attributes=True)

class UpdateUserProfileRequest(BaseModel):
    display_name: Optional[str] = Field(None, min_length=2, max_length=100)
    biography: Optional[str] = Field(None, max_length=500)

class UpdateUserSettingsRequest(BaseModel):
    timezone: Optional[str] = Field(None, max_length=50)
    locale: Optional[str] = Field(None, max_length=10)

class UpdateUserPreferencesRequest(BaseModel):
    currency: Optional[str] = Field(None, max_length=3)
    marketing_opt_in: Optional[bool] = None

class UpdateUserRequest(BaseModel):
    profile: Optional[UpdateUserProfileRequest] = None
    settings: Optional[UpdateUserSettingsRequest] = None
    preferences: Optional[UpdateUserPreferencesRequest] = None

class MediaResponseDTO(BaseModel):
    id: uuid.UUID
    public_url: str
    media_type: str
    mime_type: str
    file_size: int

    model_config = ConfigDict(from_attributes=True)
