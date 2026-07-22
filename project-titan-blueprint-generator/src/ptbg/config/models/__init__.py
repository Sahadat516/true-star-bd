"""Pydantic models for PTBG Configuration Engine."""

from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Dict, List, Optional, Any

class ProjectConfig(BaseModel):
    name: str = Field(default="My PTBG Project")
    version: str = Field(default="0.1.0")
    description: str = Field(default="")
    authors: List[str] = Field(default_factory=list)

class WorkspaceConfig(BaseModel):
    root_dir: str = Field(default="./")
    cache_enabled: bool = Field(default=True)
    hot_reload: bool = Field(default=False)

class UserConfig(BaseModel):
    username: str = Field(default="default_user")
    email: Optional[str] = Field(default=None)
    preferences: Dict[str, Any] = Field(default_factory=dict)

class EnvironmentConfig(BaseModel):
    debug: bool = Field(default=False)
    log_level: str = Field(default="INFO")

class PluginConfig(BaseModel):
    enabled: bool = Field(default=True)
    active_plugins: List[str] = Field(default_factory=list)
    plugin_settings: Dict[str, Any] = Field(default_factory=dict)

class AIConfig(BaseModel):
    provider: str = Field(default="openai")
    model: str = Field(default="gpt-4")
    temperature: float = Field(default=0.7)
    api_key_env_var: str = Field(default="OPENAI_API_KEY")

class ExportConfig(BaseModel):
    formats: List[str] = Field(default=["markdown", "html"])
    output_dir: str = Field(default="./output")
    zip_archive: bool = Field(default=False)

class TemplateConfig(BaseModel):
    engine: str = Field(default="jinja2")
    templates_dir: str = Field(default="./templates")
    partials_dir: str = Field(default="./templates/partials")

class PTBGEngineConfig(BaseSettings):
    """The unified, central configuration model."""
    project: ProjectConfig = Field(default_factory=ProjectConfig)
    workspace: WorkspaceConfig = Field(default_factory=WorkspaceConfig)
    user: UserConfig = Field(default_factory=UserConfig)
    environment: EnvironmentConfig = Field(default_factory=EnvironmentConfig)
    plugin: PluginConfig = Field(default_factory=PluginConfig)
    ai: AIConfig = Field(default_factory=AIConfig)
    export: ExportConfig = Field(default_factory=ExportConfig)
    template: TemplateConfig = Field(default_factory=TemplateConfig)

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_nested_delimiter="__",
        extra="ignore"
    )
