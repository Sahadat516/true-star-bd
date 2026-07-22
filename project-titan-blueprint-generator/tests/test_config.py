import os
import pytest
import shutil
from pathlib import Path
from typer.testing import CliRunner
import yaml
from ptbg.main import app
from ptbg.config import loader, PTBGEngineConfig
from ptbg.config.exceptions import InvalidSchemaError

runner = CliRunner()

@pytest.fixture(autouse=True)
def clean_env(tmp_path):
    # Store original
    orig_env = os.environ.copy()
    
    # Store original config dir
    orig_config_dir = loader.config_dir
    loader.config_dir = tmp_path
    
    loader.clear_cache()
    yield
    # Restore original
    os.environ.clear()
    os.environ.update(orig_env)
    loader.config_dir = orig_config_dir
    loader.clear_cache()

def test_default_values():
    config = loader.load_configuration(force_reload=True)
    assert config.project.name == "My PTBG Project"
    assert config.ai.provider == "openai"

def test_yaml_merge(tmp_path):
    # Create default.yaml
    default_yaml = {"project": {"name": "Base Project"}, "ai": {"temperature": 0.5}}
    with open(tmp_path / "default.yaml", "w") as f:
        yaml.dump(default_yaml, f)
        
    # Create project.yaml
    project_yaml = {"project": {"version": "2.0.0"}}
    with open(tmp_path / "project.yaml", "w") as f:
        yaml.dump(project_yaml, f)
        
    # Create ai.yaml
    ai_yaml = {"temperature": 0.9}
    with open(tmp_path / "ai.yaml", "w") as f:
        yaml.dump(ai_yaml, f)
        
    config = loader.load_configuration(force_reload=True)
    assert config.project.name == "Base Project"
    assert config.project.version == "2.0.0"
    assert config.ai.temperature == 0.9

def test_env_override():
    os.environ["PROJECT__NAME"] = "Env Overridden Name"
    os.environ["AI__TEMPERATURE"] = "1.0"
    
    config = loader.load_configuration(force_reload=True)
    assert config.project.name == "Env Overridden Name"
    assert config.ai.temperature == 1.0

def test_invalid_schema(tmp_path):
    # AI temperature is a float, providing string that cannot be cast will fail
    with open(tmp_path / "default.yaml", "w") as f:
        yaml.dump({"ai": {"temperature": "not_a_number"}}, f)
        
    with pytest.raises(InvalidSchemaError):
        loader.load_configuration(force_reload=True)

def test_cli_show():
    result = runner.invoke(app, ["config", "show"])
    assert result.exit_code == 0
    assert "Current PTBG Configuration" in result.stdout

def test_cli_validate():
    result = runner.invoke(app, ["config", "validate"])
    assert result.exit_code == 0

def test_cli_export(tmp_path):
    out_file = tmp_path / "out.yaml"
    result = runner.invoke(app, ["config", "export", "--output", str(out_file)])
    assert result.exit_code == 0
    assert out_file.exists()
