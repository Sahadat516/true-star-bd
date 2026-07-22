import uuid
from datetime import datetime, timezone
from dataclasses import dataclass, field
from typing import Optional

@dataclass
class UserProfile:
    user_id: uuid.UUID
    display_name: str
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    biography: Optional[str] = None
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = None
    created_by: Optional[uuid.UUID] = None
    updated_by: Optional[uuid.UUID] = None
    version: int = 1

@dataclass
class UserSettings:
    user_id: uuid.UUID
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    timezone: str = "UTC"
    locale: str = "en-US"
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = None
    created_by: Optional[uuid.UUID] = None
    updated_by: Optional[uuid.UUID] = None
    version: int = 1

@dataclass
class UserPreferences:
    user_id: uuid.UUID
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    currency: str = "USD"
    marketing_opt_in: bool = False
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = None
    created_by: Optional[uuid.UUID] = None
    updated_by: Optional[uuid.UUID] = None
    version: int = 1

@dataclass
class User:
    username: str
    email: str
    password_hash: str
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    is_active: bool = True
    profile: Optional[UserProfile] = None
    settings: Optional[UserSettings] = None
    preferences: Optional[UserPreferences] = None
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = None
    created_by: Optional[uuid.UUID] = None
    updated_by: Optional[uuid.UUID] = None
    version: int = 1
