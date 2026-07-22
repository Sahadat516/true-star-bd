"""Configuration Validators."""

from typing import Dict, Any
from ptbg.config.models import PTBGEngineConfig
from pydantic import ValidationError
from ptbg.config.exceptions import InvalidSchemaError

def validate_config_dict(config_data: Dict[str, Any]) -> PTBGEngineConfig:
    """Validate a raw dictionary against the PTBGEngineConfig schema."""
    try:
        return PTBGEngineConfig(**config_data)
    except ValidationError as e:
        raise InvalidSchemaError(f"Validation failed: {e}") from e
