import logging
from rich.logging import RichHandler

def setup_logger(name: str = "ptbg") -> logging.Logger:
    """Setup a Rich logger."""
    logging.basicConfig(
        level="INFO",
        format="%(message)s",
        datefmt="[%X]",
        handlers=[RichHandler(rich_tracebacks=True, show_path=False)]
    )
    return logging.getLogger(name)

logger = setup_logger()
