import uuid
from typing import Optional
from sqlalchemy.orm import Session
from src.domain.entities import User
from src.domain.repository_interfaces import UserRepository
from src.infrastructure.database.models import UserModel
from src.infrastructure.mappers import UserMapper

class SQLAlchemyUserRepository(UserRepository):
    def __init__(self, session: Session):
        self.session = session

    def get_by_id(self, user_id: uuid.UUID) -> Optional[User]:
        model = self.session.query(UserModel).filter(UserModel.id == user_id, UserModel.deleted_at == None).first()
        return UserMapper.to_domain(model)

    def get_by_username(self, username: str) -> Optional[User]:
        model = self.session.query(UserModel).filter(UserModel.username == username, UserModel.deleted_at == None).first()
        return UserMapper.to_domain(model)

    def get_by_email(self, email: str) -> Optional[User]:
        model = self.session.query(UserModel).filter(UserModel.email == email, UserModel.deleted_at == None).first()
        return UserMapper.to_domain(model)

    def save(self, user: User) -> User:
        model = UserMapper.to_model(user)
        self.session.merge(model)
        self.session.commit()
        return user

    def delete(self, user_id: uuid.UUID) -> None:
        model = self.session.query(UserModel).filter(UserModel.id == user_id).first()
        if model:
            from datetime import datetime, timezone
            model.deleted_at = datetime.now(timezone.utc)
            self.session.commit()
