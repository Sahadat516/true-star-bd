import typer
import yaml
import os
from pathlib import Path
from rich.console import Console
from ptbg.core.logger import logger
from ptbg.config import loader, PTBGEngineConfig
from ptbg.config.exceptions import ConfigError

app = typer.Typer()
console = Console()

@app.command("show")
def show_config(
    force_reload: bool = typer.Option(False, "--force-reload", help="Bypass cache and reload"),
):
    """Show the current configuration."""
    try:
        config = loader.load_configuration(force_reload=force_reload)
        console.print("\n[bold cyan]Current PTBG Configuration:[/bold cyan]")
        config_yaml = yaml.dump(config.model_dump(), sort_keys=False)
        console.print(f"[green]{config_yaml}[/green]")
    except ConfigError as e:
        logger.error(f"Failed to load configuration: {e}")
        raise typer.Exit(1)

@app.command("validate")
def validate_config():
    """Validate the current configuration."""
    try:
        config = loader.load_configuration(force_reload=True)
        logger.info("[bold green]✓ Configuration is valid.[/bold green]", extra={"markup": True})
    except ConfigError as e:
        logger.error(f"[bold red]Configuration validation failed:[/bold red] {e}", extra={"markup": True})
        raise typer.Exit(1)

@app.command("edit")
def edit_config(
    file: str = typer.Argument("default.yaml", help="Configuration file to edit (e.g., default.yaml, project.yaml)"),
):
    """Edit a configuration file in the default editor."""
    config_path = Path.cwd() / "config" / file
    if not config_path.exists():
        logger.warning(f"{file} does not exist. It will be created.")
        config_path.parent.mkdir(parents=True, exist_ok=True)
        config_path.touch()
    
    typer.launch(str(config_path))
    logger.info(f"Finished editing {file}.")
    loader.clear_cache()

@app.command("reset")
def reset_config():
    """Reset configuration by clearing cache."""
    loader.clear_cache()
    logger.info("Configuration cache reset successfully.")

@app.command("export")
def export_config(
    output: str = typer.Option("config_export.yaml", "--output", "-o", help="Output file path"),
):
    """Export the fully resolved configuration to a single YAML file."""
    try:
        config = loader.load_configuration()
        output_path = Path(output)
        with open(output_path, "w", encoding="utf-8") as f:
            yaml.dump(config.model_dump(), f, sort_keys=False)
        logger.info(f"[green]✓ Configuration exported to {output_path}[/green]", extra={"markup": True})
    except ConfigError as e:
        logger.error(f"Failed to export configuration: {e}")
        raise typer.Exit(1)
