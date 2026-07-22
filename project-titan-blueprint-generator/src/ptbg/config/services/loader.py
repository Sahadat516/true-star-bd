"""Configuration Engine Loader Service."""

import os
import yaml
from pathlib import Path
from typing import Dict, Any, Optional
from pydantic import ValidationError
from dotenv import load_dotenv

from ptbg.core.logger import logger
from ptbg.config.models import PTBGEngineConfig
from ptbg.config.exceptions import (
    CorruptedYamlError,
    PermissionDeniedError,
    InvalidSchemaError,
    MissingConfigError
)

class ConfigLoader:
    _instance: Optional['ConfigLoader'] = None
    _cache: Optional[PTBGEngineConfig] = None

    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            cls._instance = super(ConfigLoader, cls).__new__(cls)
        return cls._instance

    def __init__(self, config_dir: str = "config"):
        if not hasattr(self, "config_dir"):
            self.config_dir = Path(config_dir)

    def _deep_merge(self, dict1: Dict[str, Any], dict2: Dict[str, Any]) -> Dict[str, Any]:
        """Deep merge dict2 into dict1."""
        result = dict1.copy()
        for key, value in dict2.items():
            if key in result and isinstance(result[key], dict) and isinstance(value, dict):
                result[key] = self._deep_merge(result[key], value)
            else:
                result[key] = value
        return result

    def _load_yaml(self, file_path: Path) -> Dict[str, Any]:
        """Safely load a YAML file."""
        if not file_path.exists():
            return {}
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = yaml.safe_load(f)
                return data if data is not None else {}
        except yaml.YAMLError as e:
            logger.error(f"Failed to parse YAML file {file_path}: {e}")
            raise CorruptedYamlError(f"Corrupted YAML in {file_path}") from e
        except PermissionError as e:
            logger.error(f"Permission denied reading {file_path}")
            raise PermissionDeniedError(f"Cannot read {file_path}") from e

    def _load_env_vars(self):
        """Load .env file if it exists."""
        env_path = Path(".env")
        if env_path.exists():
            load_dotenv(dotenv_path=env_path, override=True)
            logger.debug(f"Loaded environment variables from {env_path}")

    def load_configuration(self, force_reload: bool = False, cli_overrides: Optional[Dict[str, Any]] = None) -> PTBGEngineConfig:
        """
        Loads and merges configuration from all sources:
        default.yaml -> modular yaml files -> project.yaml -> user.yaml -> env vars -> CLI flags.
        """
        if self._cache and not force_reload:
            logger.debug("Returning cached configuration.")
            if cli_overrides:
                # Merge CLI overrides over the cached dict and re-validate
                merged = self._deep_merge(self._cache.model_dump(), cli_overrides)
                self._cache = PTBGEngineConfig(**merged)
            return self._cache

        logger.info("Initializing Configuration Engine...")

        # Base dictionary to hold merged configurations
        merged_config: Dict[str, Any] = {}

        # Define loading sequence
        files_to_load = [
            ("default.yaml", None),
            ("templates.yaml", "template"),
            ("export.yaml", "export"),
            ("ai.yaml", "ai"),
            ("project.yaml", None),
            ("user.yaml", None)
        ]

        for filename, section in files_to_load:
            file_path = self.config_dir / filename
            data = self._load_yaml(file_path)
            if data:
                logger.debug(f"Loaded {filename}")
                if section:
                    data = {section: data}
                merged_config = self._deep_merge(merged_config, data)

        # Environment variables are automatically handled by BaseSettings instantiation,
        # but we need to ensure .env is loaded.
        self._load_env_vars()

        if cli_overrides:
            merged_config = self._deep_merge(merged_config, cli_overrides)
            logger.debug("Applied CLI overrides.")

        try:
            # Instantiate the Pydantic Settings model
            # BaseSettings will read **merged_config and override with environment variables.
            config = PTBGEngineConfig(**merged_config)
            self._cache = config
            logger.info("[green]✓ Configuration Engine loaded successfully.[/green]", extra={"markup": True})
            return config
        except ValidationError as e:
            logger.error(f"Configuration schema validation failed: {e}")
            raise InvalidSchemaError("Invalid configuration schema.") from e

    def clear_cache(self):
        """Clear the configuration cache to force a hot reload on next fetch."""
        self._cache = None
        logger.info("Configuration cache cleared.")

loader = ConfigLoader()
