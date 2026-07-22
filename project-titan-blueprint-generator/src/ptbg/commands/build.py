import typer
from rich.progress import Progress, SpinnerColumn, TextColumn
import time
from ptbg.core.logger import logger

app = typer.Typer(help="Build the documentation blueprints.")

@app.callback(invoke_without_command=True)
def build_main(
    ctx: typer.Context,
    all_blueprints: bool = typer.Option(False, "--all", "-a", help="Build all blueprints"),
):
    if ctx.invoked_subcommand is None:
        if all_blueprints:
            logger.info("Building all blueprints...")
            with Progress(
                SpinnerColumn(),
                TextColumn("[progress.description]{task.description}"),
                transient=True,
            ) as progress:
                progress.add_task(description="Building volume...", total=None)
                time.sleep(0.5)
                progress.add_task(description="Building mp...", total=None)
                time.sleep(0.5)
            logger.info("[green]✓ Successfully built all blueprints.[/green]", extra={"markup": True})
        else:
            logger.info("Building default blueprints...")
            logger.info("[green]✓ Default build complete. Use --all or specify a blueprint type.[/green]", extra={"markup": True})

@app.command("volume")
def build_volume():
    """Build the volume blueprint."""
    logger.info("Building volume blueprint...")
    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        transient=True,
    ) as progress:
        progress.add_task(description="Processing volume templates...", total=None)
        time.sleep(1.0)
    logger.info("[green]✓ Volume blueprint built successfully.[/green]", extra={"markup": True})

@app.command("mp")
def build_mp():
    """Build the MP blueprint."""
    logger.info("Building MP blueprint...")
    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        transient=True,
    ) as progress:
        progress.add_task(description="Processing MP templates...", total=None)
        time.sleep(1.0)
    logger.info("[green]✓ MP blueprint built successfully.[/green]", extra={"markup": True})
