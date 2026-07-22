import uuid
from abc import ABC, abstractmethod
from typing import IO
from src.domain.media_entities import Media, MediaType

class MediaService(ABC):
    @abstractmethod
    def upload_media(self, owner_id: uuid.UUID, owner_type: str, media_type: MediaType, file_stream: IO, original_filename: str, content_type: str) -> Media:
        pass

    @abstractmethod
    def delete_media(self, owner_id: uuid.UUID, media_type: MediaType) -> None:
        pass
