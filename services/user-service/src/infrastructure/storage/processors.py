import io
from PIL import Image
from typing import Tuple, Dict, Any
import hashlib

ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

class FileValidator:
    @staticmethod
    def validate_image(file_stream: io.BytesIO, content_type: str) -> None:
        if content_type not in ALLOWED_MIME_TYPES:
            raise ValueError(f"Invalid MIME type: {content_type}. Allowed: {ALLOWED_MIME_TYPES}")
        
        file_stream.seek(0, 2)
        size = file_stream.tell()
        file_stream.seek(0)
        
        if size > MAX_FILE_SIZE:
            raise ValueError(f"File size {size} exceeds maximum {MAX_FILE_SIZE} bytes.")
            
        try:
            img = Image.open(file_stream)
            img.verify() # Validates the image structure without loading the whole image
            file_stream.seek(0)
        except Exception:
            raise ValueError("Corrupted image or invalid format.")

class ImageProcessor:
    @staticmethod
    def process_image(file_stream: io.BytesIO, generate_thumbnail: bool = True) -> Dict[str, Any]:
        """
        Strips metadata and generates variants.
        Returns a dict with processed streams and metadata.
        """
        img = Image.open(file_stream)
        
        # Convert to RGB to strip alpha if needed (e.g., for JPEG), but we allow PNG/WEBP
        if img.mode in ("RGBA", "P") and img.format in ("JPEG", "JPG"):
            img = img.convert("RGB")
            
        # Strip EXIF metadata implicitly by not passing `exif` on save
        
        # Main processed image
        main_stream = io.BytesIO()
        output_format = img.format if img.format else 'JPEG'
        img.save(main_stream, format=output_format, quality=85)
        main_stream.seek(0)
        
        # Checksum on main processed image
        checksum = hashlib.md5(main_stream.read()).hexdigest()
        main_stream.seek(0)
        
        variants = {
            "original": main_stream,
            "metadata": {
                "width": img.width,
                "height": img.height,
                "format": output_format
            },
            "checksum": checksum,
            "size": main_stream.getbuffer().nbytes
        }
        
        if generate_thumbnail:
            thumb = img.copy()
            thumb.thumbnail((256, 256)) # Preserve aspect ratio
            thumb_stream = io.BytesIO()
            thumb.save(thumb_stream, format=output_format, quality=85)
            thumb_stream.seek(0)
            variants["thumbnail"] = thumb_stream
            
        return variants
