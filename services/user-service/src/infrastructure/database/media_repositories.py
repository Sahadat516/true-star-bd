import uuid
from typing import Optional
from sqlalchemy.orm import Session
from src.domain.media_entities import Media, MediaType
from src.domain.media_repository_interfaces import MediaRepository
from src.infrastructure.database.models import MediaModel
from src.infrastructure.media_mappers import MediaMapper

class SQLAlchemyMediaRepository(MediaRepository):
    def __init__(self, session: Session):
        self.session = session

    def get_by_id(self, media_id: uuid.UUID) -> Optional[Media]:
        model = self.session.query(MediaModel).filter(
            MediaModel.id == media_id, 
            MediaModel.deleted_at == None
        ).first()
        return MediaMapper.to_domain(model)

    def get_active_by_owner_and_type(self, owner_id: uuid.UUID, media_type: MediaType) -> Optional[Media]:
        model = self.session.query(MediaModel).filter(
            MediaModel.owner_id == owner_id,
            MediaModel.media_type == media_type.value,
            MediaModel.deleted_at == None
        ).order_by(MediaModel.created_at.desc()).first()
        return MediaMapper.to_domain(model)
        
    def save(self, media: Media) -> Media:
        model = MediaMapper.to_model(media)
        self.session.merge(model)
        self.session.commit()
        return media

    def soft_delete(self, media_id: uuid.UUID) -> None:
        model = self.session.query(MediaModel).filter(MediaModel.id == media_id).first()
        if model:
            from datetime import datetime, timezone
            model.deleted_at = datetime.now(timezone.utc)
            self.session.commit()
