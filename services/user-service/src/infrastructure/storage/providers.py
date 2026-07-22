import os
import shutil
from abc import ABC, abstractmethod
from typing import IO
from src.domain.media_entities import StorageProvider

class StorageAdapter(ABC):
    @abstractmethod
    def save_file(self, file_stream: IO, storage_key: str) -> str:
        """Saves file and returns the public URL or path."""
        pass

    @abstractmethod
    def delete_file(self, storage_key: str) -> None:
        pass

    @abstractmethod
    def get_provider_type(self) -> StorageProvider:
        pass


class LocalStorageAdapter(StorageAdapter):
    def __init__(self, base_path: str = "./uploads", base_url: str = "/uploads"):
        self.base_path = base_path
        self.base_url = base_url
        os.makedirs(self.base_path, exist_ok=True)

    def save_file(self, file_stream: IO, storage_key: str) -> str:
        # Create directories if needed based on storage_key
        full_path = os.path.join(self.base_path, storage_key)
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        
        with open(full_path, "wb") as f:
            shutil.copyfileobj(file_stream, f)
            
        # Return URL
        return f"{self.base_url}/{storage_key}"

    def delete_file(self, storage_key: str) -> None:
        full_path = os.path.join(self.base_path, storage_key)
        if os.path.exists(full_path):
            os.remove(full_path)

    def get_provider_type(self) -> StorageProvider:
        return StorageProvider.LOCAL


class S3StorageAdapter(StorageAdapter):
    # Stub for future implementation
    def __init__(self, bucket_name: str):
        self.bucket_name = bucket_name

    def save_file(self, file_stream: IO, storage_key: str) -> str:
        # Upload to S3 logic here
        return f"https://{self.bucket_name}.s3.amazonaws.com/{storage_key}"

    def delete_file(self, storage_key: str) -> None:
        # Delete from S3 logic here
        pass

    def get_provider_type(self) -> StorageProvider:
        return StorageProvider.S3
