import uuid
from abc import ABC, abstractmethod
from typing import Optional, List
from .entities import User, UserProfile, UserSettings, UserPreferences

class UserRepository(ABC):
    @abstractmethod
    def get_by_id(self, user_id: uuid.UUID) -> Optional[User]:
        pass
        
    @abstractmethod
    def get_by_username(self, username: str) -> Optional[User]:
        pass

    @abstractmethod
    def get_by_email(self, email: str) -> Optional[User]:
        pass

    @abstractmethod
    def save(self, user: User) -> User:
        pass

    @abstractmethod
    def delete(self, user_id: uuid.UUID) -> None:
        pass
