import uuid
import logging
from typing import Optional
from src.domain.repository_interfaces import UserRepository
from src.application.service_interfaces import UserService as UserServiceInterface
from src.application.dtos import UserResponseDTO, UpdateUserRequest, UserProfileDTO, UserSettingsDTO, UserPreferencesDTO
from src.domain.entities import UserProfile, UserSettings, UserPreferences

logger = logging.getLogger(__name__)

class UserService(UserServiceInterface):
    def __init__(self, user_repository: UserRepository):
        self.user_repository = user_repository

    def get_user_by_id(self, user_id: uuid.UUID) -> Optional[UserResponseDTO]:
        user = self.user_repository.get_by_id(user_id)
        if not user:
            return None
            
        profile_dto = UserProfileDTO(
            display_name=user.profile.display_name,
            biography=user.profile.biography
        ) if user.profile else None
        
        settings_dto = UserSettingsDTO(
            timezone=user.settings.timezone,
            locale=user.settings.locale
        ) if user.settings else None
        
        preferences_dto = UserPreferencesDTO(
            currency=user.preferences.currency,
            marketing_opt_in=user.preferences.marketing_opt_in
        ) if user.preferences else None

        return UserResponseDTO(
            id=user.id,
            username=user.username,
            email=user.email,
            is_active=user.is_active,
            profile=profile_dto,
            settings=settings_dto,
            preferences=preferences_dto
        )

    def update_user(self, user_id: uuid.UUID, request: UpdateUserRequest) -> UserResponseDTO:
        user = self.user_repository.get_by_id(user_id)
        if not user:
            raise ValueError("User not found")
            
        if request.profile:
            if not user.profile:
                user.profile = UserProfile(user_id=user.id, display_name=request.profile.display_name or user.username)
            if request.profile.display_name is not None:
                user.profile.display_name = request.profile.display_name
            if request.profile.biography is not None:
                user.profile.biography = request.profile.biography
            logger.info(f"Audit: User {user_id} updated profile")
            
        if request.settings:
            if not user.settings:
                user.settings = UserSettings(user_id=user.id)
            if request.settings.timezone is not None:
                user.settings.timezone = request.settings.timezone
            if request.settings.locale is not None:
                user.settings.locale = request.settings.locale
            logger.info(f"Audit: User {user_id} updated settings")
            
        if request.preferences:
            if not user.preferences:
                user.preferences = UserPreferences(user_id=user.id)
            if request.preferences.currency is not None:
                user.preferences.currency = request.preferences.currency
            if request.preferences.marketing_opt_in is not None:
                user.preferences.marketing_opt_in = request.preferences.marketing_opt_in
            logger.info(f"Audit: User {user_id} updated preferences")

        self.user_repository.save(user)
        return self.get_user_by_id(user_id)
