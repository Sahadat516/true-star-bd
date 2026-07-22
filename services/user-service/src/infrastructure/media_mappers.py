import json
from src.domain.media_entities import Media, MediaType, StorageProvider, ImageMetadata
from src.infrastructure.database.models import MediaModel

class MediaMapper:
    @staticmethod
    def to_domain(model: MediaModel) -> Media:
        if not model:
            return None
        
        metadata = None
        if model.metadata_json:
            try:
                meta_dict = json.loads(model.metadata_json)
                metadata = ImageMetadata(**meta_dict)
            except Exception:
                pass
                
        return Media(
            id=model.id,
            owner_id=model.owner_id,
            owner_type=model.owner_type,
            media_type=MediaType(model.media_type),
            mime_type=model.mime_type,
            file_size=model.file_size,
            checksum=model.checksum,
            storage_provider=StorageProvider(model.storage_provider),
            storage_key=model.storage_key,
            original_filename=model.original_filename,
            public_url=model.public_url,
            metadata=metadata,
            created_at=model.created_at,
            updated_at=model.updated_at,
            deleted_at=model.deleted_at,
            version=model.version
        )

    @staticmethod
    def to_model(entity: Media) -> MediaModel:
        if not entity:
            return None
            
        metadata_json = None
        if entity.metadata:
            metadata_json = json.dumps({
                "width": entity.metadata.width,
                "height": entity.metadata.height,
                "format": entity.metadata.format
            })
            
        return MediaModel(
            id=entity.id,
            owner_id=entity.owner_id,
            owner_type=entity.owner_type,
            media_type=entity.media_type.value,
            mime_type=entity.mime_type,
            file_size=entity.file_size,
            checksum=entity.checksum,
            storage_provider=entity.storage_provider.value,
            storage_key=entity.storage_key,
            original_filename=entity.original_filename,
            public_url=entity.public_url,
            metadata_json=metadata_json,
            created_at=entity.created_at,
            updated_at=entity.updated_at,
            deleted_at=entity.deleted_at,
            version=entity.version
        )
