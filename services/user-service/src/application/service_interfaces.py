import uuid
from abc import ABC, abstractmethod
from typing import Optional
from src.application.dtos import UserResponseDTO, UpdateUserRequest

class UserService(ABC):
    @abstractmethod
    def get_user_by_id(self, user_id: uuid.UUID) -> Optional[UserResponseDTO]:
        pass

    @abstractmethod
    def update_user(self, user_id: uuid.UUID, request: UpdateUserRequest) -> UserResponseDTO:
        pass
