import sys
import typer
from rich.table import Table
from rich.console import Console
from pathlib import Path
from ptbg.core.logger import logger

def doctor_cmd():
    """Check the health of the workspace and CLI dependencies."""
    console = Console()
    table = Table(title="PTBG Doctor Report", show_header=True, header_style="bold magenta")
    table.add_column("Check", style="cyan")
    table.add_column("Status", style="green")
    table.add_column("Details")

    # Check Python version
    py_version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    if sys.version_info >= (3, 13):
        table.add_row("Python Version", "PASS", f"v{py_version}")
    else:
        table.add_row("Python Version", "[red]FAIL[/red]", f"v{py_version} (Requires >= 3.13)")

    # Check Workspace Directories
    workspace = Path.cwd()
    dirs = ["config", "templates", "output", "logs"]
    missing_dirs = []
    for d in dirs:
        if not (workspace / d).exists():
            missing_dirs.append(d)
            
    if missing_dirs:
        table.add_row("Workspace Dirs", "[yellow]WARN[/yellow]", f"Missing: {', '.join(missing_dirs)}")
    else:
        table.add_row("Workspace Dirs", "PASS", "All required directories exist")

    # Check config
    if (workspace / "config" / "config.yaml").exists():
        table.add_row("Configuration", "PASS", "config.yaml found")
    else:
        table.add_row("Configuration", "[yellow]WARN[/yellow]", "No config.yaml found")

    console.print(table)
    if missing_dirs:
        logger.info("Tip: Run 'ptbg init' to setup missing workspace directories.")
