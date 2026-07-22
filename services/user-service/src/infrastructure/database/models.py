import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Integer, Boolean, ForeignKey
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy.dialects.postgresql import UUID

Base = declarative_base()

class AuditableBase(Base):
    __abstract__ = True
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
    deleted_at = Column(DateTime(timezone=True), nullable=True)
    created_by = Column(UUID(as_uuid=True), nullable=True)
    updated_by = Column(UUID(as_uuid=True), nullable=True)
    version = Column(Integer, default=1, nullable=False)

class UserModel(AuditableBase):
    __tablename__ = 'users'
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    
    profile = relationship("UserProfileModel", back_populates="user", uselist=False, cascade="all, delete-orphan")
    settings = relationship("UserSettingsModel", back_populates="user", uselist=False, cascade="all, delete-orphan")
    preferences = relationship("UserPreferencesModel", back_populates="user", uselist=False, cascade="all, delete-orphan")

class UserProfileModel(AuditableBase):
    __tablename__ = 'user_profiles'
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    display_name = Column(String(100), nullable=False)
    biography = Column(String(500), nullable=True)
    
    user = relationship("UserModel", back_populates="profile")

class UserSettingsModel(AuditableBase):
    __tablename__ = 'user_settings'
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    timezone = Column(String(50), default='UTC', nullable=False)
    locale = Column(String(10), default='en-US', nullable=False)
    
    user = relationship("UserModel", back_populates="settings")

class UserPreferencesModel(AuditableBase):
    __tablename__ = 'user_preferences'
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    currency = Column(String(3), default='USD', nullable=False)
    marketing_opt_in = Column(Boolean, default=False, nullable=False)
    
    user = relationship("UserModel", back_populates="preferences")

class MediaModel(AuditableBase):
    __tablename__ = 'media'
    owner_id = Column(UUID(as_uuid=True), index=True, nullable=False)
    owner_type = Column(String(50), nullable=False)
    media_type = Column(String(50), index=True, nullable=False)
    mime_type = Column(String(50), nullable=False)
    file_size = Column(Integer, nullable=False)
    checksum = Column(String(64), nullable=False)
    storage_provider = Column(String(50), nullable=False)
    storage_key = Column(String(500), unique=True, nullable=False)
    original_filename = Column(String(255), nullable=False)
    public_url = Column(String(500), nullable=True)
    metadata_json = Column(String(1000), nullable=True) # Will store JSON string for sqlite compatibility, or JSONB in postgres
