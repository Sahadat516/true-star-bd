import uuid
import logging
import io
from typing import IO
from src.domain.media_entities import Media, MediaType, ImageMetadata
from src.domain.media_repository_interfaces import MediaRepository
from src.application.media_service_interfaces import MediaService as MediaServiceInterface
from src.infrastructure.storage.providers import StorageAdapter
from src.infrastructure.storage.processors import FileValidator, ImageProcessor

logger = logging.getLogger(__name__)

class MediaService(MediaServiceInterface):
    def __init__(self, media_repository: MediaRepository, storage_adapter: StorageAdapter):
        self.media_repository = media_repository
        self.storage_adapter = storage_adapter

    def upload_media(self, owner_id: uuid.UUID, owner_type: str, media_type: MediaType, file_stream: IO, original_filename: str, content_type: str) -> Media:
        # Validate File
        FileValidator.validate_image(file_stream, content_type)
        
        # Process Image (strip metadata, generate variants)
        processed_data = ImageProcessor.process_image(file_stream, generate_thumbnail=(media_type == MediaType.AVATAR))
        main_stream = processed_data["original"]
        meta_dict = processed_data["metadata"]
        checksum = processed_data["checksum"]
        size = processed_data["size"]
        
        metadata = ImageMetadata(width=meta_dict["width"], height=meta_dict["height"], format=meta_dict["format"])
        
        # Replace rule: Only one active avatar/cover per user.
        # Archive existing media by soft-deleting.
        existing_media = self.media_repository.get_active_by_owner_and_type(owner_id, media_type)
        if existing_media:
            self.media_repository.soft_delete(existing_media.id)
            logger.info(f"Audit: Archived previous {media_type.value} for owner {owner_id}")
            
        media_id = uuid.uuid4()
        extension = original_filename.split(".")[-1] if "." in original_filename else "jpg"
        storage_key = f"{owner_type}/{owner_id}/{media_type.value}/{media_id}.{extension}"
        
        # Upload to Storage
        public_url = self.storage_adapter.save_file(main_stream, storage_key)
        
        if "thumbnail" in processed_data:
            thumb_key = f"{owner_type}/{owner_id}/{media_type.value}/{media_id}_thumb.{extension}"
            self.storage_adapter.save_file(processed_data["thumbnail"], thumb_key)
        
        # Save to Database
        media = Media(
            id=media_id,
            owner_id=owner_id,
            owner_type=owner_type,
            media_type=media_type,
            mime_type=content_type,
            file_size=size,
            checksum=checksum,
            storage_provider=self.storage_adapter.get_provider_type(),
            storage_key=storage_key,
            original_filename=original_filename,
            public_url=public_url,
            metadata=metadata
        )
        
        self.media_repository.save(media)
        logger.info(f"Audit: Uploaded {media_type.value} for owner {owner_id} - ID: {media_id}")
        
        return media

    def delete_media(self, owner_id: uuid.UUID, media_type: MediaType) -> None:
        existing_media = self.media_repository.get_active_by_owner_and_type(owner_id, media_type)
        if existing_media:
            self.media_repository.soft_delete(existing_media.id)
            # Depending on retention policy, we may or may not delete from actual storage right away.
            # For this sprint, we'll just soft delete the record to fulfill the requirement.
            logger.info(f"Audit: Deleted {media_type.value} for owner {owner_id} - ID: {existing_media.id}")
