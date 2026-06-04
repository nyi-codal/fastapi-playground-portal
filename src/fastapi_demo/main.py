import os
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from fastapi_demo.database import create_db_tables
from fastapi_demo.routers import auth, credentials, endpoints, playground
from fastapi_demo.services import http_client as http_client_service


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    create_db_tables()
    http_client_service.client = httpx.AsyncClient(timeout=30.0)
    yield
    await http_client_service.client.aclose()
    http_client_service.client = None


app = FastAPI(title="API Playground", lifespan=lifespan)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(credentials.router, prefix="/credentials", tags=["credentials"])
app.include_router(endpoints.router, prefix="/endpoints", tags=["endpoints"])
app.include_router(playground.router, prefix="/playground", tags=["playground"])

_static_dir = os.path.join(os.path.dirname(__file__), "static")


@app.get("/", include_in_schema=False)
async def serve_root() -> FileResponse:
    return FileResponse(os.path.join(_static_dir, "index.html"))


app.mount("/static", StaticFiles(directory=_static_dir), name="static")
