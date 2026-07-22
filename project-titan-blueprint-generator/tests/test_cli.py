import pytest
from typer.testing import CliRunner
from ptbg.main import app

runner = CliRunner()

def test_version():
    result = runner.invoke(app, ["version"])
    assert result.exit_code == 0
    assert "PTBG CLI" in result.stdout

def test_help():
    result = runner.invoke(app, ["--help"])
    assert result.exit_code == 0
    assert "Project Titan Blueprint Generator CLI" in result.stdout
