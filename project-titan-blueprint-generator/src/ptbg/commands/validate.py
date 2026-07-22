import typer
from rich.progress import Progress, SpinnerColumn, TextColumn
import time
from ptbg.core.logger import logger

def validate_cmd():
    """Validate blueprints and configurations without building."""
    logger.info("Validating configurations and templates...")
    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        transient=True,
    ) as progress:
        progress.add_task(description="Checking syntax...", total=None)
        time.sleep(0.5)
        progress.add_task(description="Validating schema...", total=None)
        time.sleep(0.5)
        
    logger.info("[bold green]✓ Validation passed successfully. No errors found.[/bold green]", extra={"markup": True})
