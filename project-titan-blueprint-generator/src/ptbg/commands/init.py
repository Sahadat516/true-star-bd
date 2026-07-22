import typer
import yaml
from pathlib import Path
from ptbg.core.logger import logger
from ptbg.config.models import PTBGEngineConfig

def init_cmd(force: bool = typer.Option(False, "--force", "-f", help="Force initialization even if files exist")):
    """Initialize a new PTBG workspace in the current directory."""
    workspace = Path.cwd()
    logger.info(f"Initializing PTBG workspace in {workspace}...")
    
    dirs_to_create = ["config", "templates", "output", "logs"]
    for d in dirs_to_create:
        dir_path = workspace / d
        dir_path.mkdir(exist_ok=True)
        (dir_path / ".gitkeep").touch()
        
    config_path = workspace / "config" / "default.yaml"
    if not config_path.exists() or force:
        config = PTBGEngineConfig()
        config_path.parent.mkdir(parents=True, exist_ok=True)
        with open(config_path, "w", encoding="utf-8") as f:
            yaml.dump(config.model_dump(), f, sort_keys=False)
        logger.info("[green]✓ Created default config/default.yaml[/green]", extra={"markup": True})
    else:
        logger.info("[yellow]! config/default.yaml already exists. Use --force to overwrite.[/yellow]", extra={"markup": True})
        
    logger.info("[bold green]Workspace initialization complete.[/bold green]", extra={"markup": True})
