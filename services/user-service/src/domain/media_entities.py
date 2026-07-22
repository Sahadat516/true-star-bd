import uuid
from datetime import datetime, timezone
from dataclasses import dataclass, field
from enum import Enum
from typing import Optional

class MediaType(str, Enum):
    AVATAR = "avatar"
    COVER_IMAGE = "cover_image"
    SELLER_LOGO = "seller_logo"
    SELLER_BANNER = "seller_banner"
    PRODUCT_IMAGE = "product_image"
    PRODUCT_VIDEO = "product_video"
    KYC_DOCUMENT = "kyc_document"
    SUPPORT_ATTACHMENT = "support_attachment"
    CHAT_ATTACHMENT = "chat_attachment"
    CMS_ASSET = "cms_asset"

class StorageProvider(str, Enum):
    LOCAL = "local"
    S3 = "s3"
    R2 = "r2"
    MINIO = "minio"

@dataclass
class ImageMetadata:
    width: int
    height: int
    format: str

@dataclass
class Media:
    owner_id: uuid.UUID
    owner_type: str
    media_type: MediaType
    mime_type: str
    file_size: int
    checksum: str
    storage_provider: StorageProvider
    storage_key: str
    original_filename: str
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    public_url: Optional[str] = None
    metadata: Optional[ImageMetadata] = None
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = None
    version: int = 1
