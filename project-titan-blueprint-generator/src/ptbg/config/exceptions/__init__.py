"""Custom exceptions for the Configuration Engine."""

class ConfigError(Exception):
    """Base exception for all configuration errors."""
    pass

class MissingConfigError(ConfigError):
    """Raised when a required configuration file or value is missing."""
    pass

class InvalidSchemaError(ConfigError):
    """Raised when a configuration fails schema validation."""
    pass

class UnknownKeyError(ConfigError):
    """Raised when an unknown configuration key is encountered."""
    pass

class MissingEnvironmentVariableError(ConfigError):
    """Raised when a required environment variable is missing."""
    pass

class CorruptedYamlError(ConfigError):
    """Raised when a YAML configuration file is malformed or corrupted."""
    pass

class PermissionDeniedError(ConfigError):
    """Raised when a configuration file cannot be read due to permissions."""
    pass
