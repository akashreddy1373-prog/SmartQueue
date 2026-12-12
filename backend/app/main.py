
import os

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from . import models
from .routers import auth


@asynccontextmanager
async def lifespan(app: FastAPI):

    Base.metadata.create_all(bind=engine)

    yield


app = FastAPI(
    title="QueueWise API",
    description="Smart Queue Management System",
    version="1.0.0",
    lifespan=lifespan
)


origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:5500,http://127.0.0.1:5500"
).split(",")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(auth.router)


@app.get("/")
def home():

    return {
        "message": "QueueWise backend is running",
        "status": "success"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy"
    }
