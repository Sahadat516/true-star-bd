import typer
import shutil
from pathlib import Path
from ptbg.core.logger import logger

def clean_cmd(
    all_files: bool = typer.Option(False, "--all", "-a", help="Clean all artifacts including logs")
):
    """Clean generated blueprints and output files."""
    workspace = Path.cwd()
    output_dir = workspace / "output"
    
    if output_dir.exists():
        for item in output_dir.iterdir():
            if item.name != ".gitkeep":
                if item.is_dir():
                    shutil.rmtree(item)
                else:
                    item.unlink()
        logger.info("[green]✓ Cleaned output directory.[/green]", extra={"markup": True})
    else:
        logger.info("Output directory not found. Nothing to clean.")
        
    if all_files:
        logs_dir = workspace / "logs"
        if logs_dir.exists():
            for item in logs_dir.iterdir():
                if item.name != ".gitkeep":
                    if item.is_dir():
                        shutil.rmtree(item)
                    else:
                        item.unlink()
            logger.info("[green]✓ Cleaned logs directory.[/green]", extra={"markup": True})
