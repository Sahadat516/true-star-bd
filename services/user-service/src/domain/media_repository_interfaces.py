import uuid
from abc import ABC, abstractmethod
from typing import Optional, List
from src.domain.media_entities import Media, MediaType

class MediaRepository(ABC):
    @abstractmethod
    def get_by_id(self, media_id: uuid.UUID) -> Optional[Media]:
        pass

    @abstractmethod
    def get_active_by_owner_and_type(self, owner_id: uuid.UUID, media_type: MediaType) -> Optional[Media]:
        pass
        
    @abstractmethod
    def save(self, media: Media) -> Media:
        pass

    @abstractmethod
    def soft_delete(self, media_id: uuid.UUID) -> None:
        pass
