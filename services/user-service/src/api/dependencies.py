from typing import Generator, Optional
import uuid
from fastapi import Depends, HTTPException, status, Header
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from src.infrastructure.database.repositories import SQLAlchemyUserRepository
from src.application.services import UserService
from src.application.service_interfaces import UserService as UserServiceInterface

# For demonstration purposes, we use SQLite. In production, this would be a Postgres connection string.
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db() -> Generator:
    try:
        db = SessionLocal()
        yield db
    finally:
        db.close()

def get_user_repository(db: Session = Depends(get_db)) -> SQLAlchemyUserRepository:
    return SQLAlchemyUserRepository(db)

def get_user_service(repository: SQLAlchemyUserRepository = Depends(get_user_repository)) -> UserServiceInterface:
    return UserService(repository)

class CurrentUser:
    def __init__(self, user_id: uuid.UUID, role: str):
        self.id = user_id
        self.role = role

def get_current_user(authorization: Optional[str] = Header(None)) -> CurrentUser:
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    
    # Mock JWT decoding based on Bearer token
    token = authorization.replace("Bearer ", "")
    parts = token.split(":")
    if len(parts) != 2:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token format. Expected user_id:role")
    
    try:
        user_id = uuid.UUID(parts[0])
        role = parts[1]
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid UUID in token")
        
    return CurrentUser(user_id=user_id, role=role)

# --- Media Dependencies ---
from src.infrastructure.database.media_repositories import SQLAlchemyMediaRepository
from src.infrastructure.storage.providers import LocalStorageAdapter
from src.application.media_services import MediaService

def get_media_repository(db: Session = Depends(get_db)) -> SQLAlchemyMediaRepository:
    return SQLAlchemyMediaRepository(db)

def get_storage_adapter() -> LocalStorageAdapter:
    return LocalStorageAdapter()

def get_media_service(
    repository: SQLAlchemyMediaRepository = Depends(get_media_repository),
    storage: LocalStorageAdapter = Depends(get_storage_adapter)
) -> MediaService:
    return MediaService(repository, storage)
