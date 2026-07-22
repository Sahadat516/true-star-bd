from src.domain.entities import User, UserProfile, UserSettings, UserPreferences
from src.infrastructure.database.models import UserModel, UserProfileModel, UserSettingsModel, UserPreferencesModel

class UserMapper:
    @staticmethod
    def to_domain(model: UserModel) -> User:
        if not model:
            return None
        
        profile = None
        if model.profile:
            profile = UserProfile(
                id=model.profile.id,
                user_id=model.profile.user_id,
                display_name=model.profile.display_name,
                biography=model.profile.biography,
                created_at=model.profile.created_at,
                updated_at=model.profile.updated_at,
                deleted_at=model.profile.deleted_at,
                created_by=model.profile.created_by,
                updated_by=model.profile.updated_by,
                version=model.profile.version
            )
            
        settings = None
        if model.settings:
            settings = UserSettings(
                id=model.settings.id,
                user_id=model.settings.user_id,
                timezone=model.settings.timezone,
                locale=model.settings.locale,
                created_at=model.settings.created_at,
                updated_at=model.settings.updated_at,
                deleted_at=model.settings.deleted_at,
                created_by=model.settings.created_by,
                updated_by=model.settings.updated_by,
                version=model.settings.version
            )
            
        preferences = None
        if model.preferences:
            preferences = UserPreferences(
                id=model.preferences.id,
                user_id=model.preferences.user_id,
                currency=model.preferences.currency,
                marketing_opt_in=model.preferences.marketing_opt_in,
                created_at=model.preferences.created_at,
                updated_at=model.preferences.updated_at,
                deleted_at=model.preferences.deleted_at,
                created_by=model.preferences.created_by,
                updated_by=model.preferences.updated_by,
                version=model.preferences.version
            )

        return User(
            id=model.id,
            username=model.username,
            email=model.email,
            password_hash=model.password_hash,
            is_active=model.is_active,
            profile=profile,
            settings=settings,
            preferences=preferences,
            created_at=model.created_at,
            updated_at=model.updated_at,
            deleted_at=model.deleted_at,
            created_by=model.created_by,
            updated_by=model.updated_by,
            version=model.version
        )

    @staticmethod
    def to_model(entity: User) -> UserModel:
        if not entity:
            return None
        
        model = UserModel(
            id=entity.id,
            username=entity.username,
            email=entity.email,
            password_hash=entity.password_hash,
            is_active=entity.is_active,
            created_at=entity.created_at,
            updated_at=entity.updated_at,
            deleted_at=entity.deleted_at,
            created_by=entity.created_by,
            updated_by=entity.updated_by,
            version=entity.version
        )
        
        if entity.profile:
            model.profile = UserProfileModel(
                id=entity.profile.id,
                user_id=entity.profile.user_id,
                display_name=entity.profile.display_name,
                biography=entity.profile.biography,
                created_at=entity.profile.created_at,
                updated_at=entity.profile.updated_at,
                deleted_at=entity.profile.deleted_at,
                created_by=entity.profile.created_by,
                updated_by=entity.profile.updated_by,
                version=entity.profile.version
            )
            
        if entity.settings:
            model.settings = UserSettingsModel(
                id=entity.settings.id,
                user_id=entity.settings.user_id,
                timezone=entity.settings.timezone,
                locale=entity.settings.locale,
                created_at=entity.settings.created_at,
                updated_at=entity.settings.updated_at,
                deleted_at=entity.settings.deleted_at,
                created_by=entity.settings.created_by,
                updated_by=entity.settings.updated_by,
                version=entity.settings.version
            )
            
        if entity.preferences:
            model.preferences = UserPreferencesModel(
                id=entity.preferences.id,
                user_id=entity.preferences.user_id,
                currency=entity.preferences.currency,
                marketing_opt_in=entity.preferences.marketing_opt_in,
                created_at=entity.preferences.created_at,
                updated_at=entity.preferences.updated_at,
                deleted_at=entity.preferences.deleted_at,
                created_by=entity.preferences.created_by,
                updated_by=entity.preferences.updated_by,
                version=entity.preferences.version
            )
            
        return model
