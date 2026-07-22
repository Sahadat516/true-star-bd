import typer
from ptbg.commands import build, init, clean, validate, doctor, config

app = typer.Typer(
    name="ptbg",
    help="Project Titan Blueprint Generator CLI",
    add_completion=False,
    rich_markup_mode="rich"
)

app.add_typer(build.app, name="build", help="Build the documentation blueprints.")
app.add_typer(config.app, name="config", help="Manage PTBG configuration.")

app.command(name="init")(init.init_cmd)
app.command(name="clean")(clean.clean_cmd)
app.command(name="validate")(validate.validate_cmd)
app.command(name="doctor")(doctor.doctor_cmd)

@app.command()
def version():
    """Show the application version."""
    from rich.console import Console
    console = Console()
    console.print("[bold green]PTBG CLI v0.1.0[/bold green]")

if __name__ == "__main__":
    app()
