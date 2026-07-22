import uvicorn
from fastapi import FastAPI
from src.api.v1.users import router as users_router
from src.infrastructure.database.models import Base
from src.api.dependencies import engine

# Generate schema in SQLite for demonstration without migrations
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="User Service API",
    description="Core user domain APIs for True Star BD",
    version="1.0.0"
)

app.include_router(users_router, prefix="/api/v1")

if __name__ == "__main__":
    uvicorn.run("src.main:app", host="0.0.0.0", port=8000, reload=True)
