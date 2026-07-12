from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.config import settings
from app.routers import stocks

app = FastAPI(
    title="Financial App API",
    description="Fundamental market-analysis API backed by Financial Modeling Prep.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(stocks.router)


@app.get("/health")
async def health():
    return {"status": "ok", "fmp_configured": bool(settings.fmp_api_key)}


# --- Serve the compiled frontend (production single-service deploy) -----------
# When a built frontend exists (Docker copies it here, or set FRONTEND_DIST),
# serve it from the same origin so no CORS/proxy config is needed in production.
_default_dist = Path(__file__).resolve().parent.parent / "static"
FRONTEND_DIST = Path(os.getenv("FRONTEND_DIST", str(_default_dist)))

if FRONTEND_DIST.is_dir():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    index_file = FRONTEND_DIST / "index.html"

    @app.exception_handler(StarletteHTTPException)
    async def spa_fallback(request, exc: StarletteHTTPException):
        # For client-side routes (e.g. /stock/AAPL) return index.html so the SPA
        # router can handle them; keep JSON 404s for the API namespace.
        if exc.status_code == 404 and not request.url.path.startswith(("/api", "/health")):
            return FileResponse(index_file)
        from fastapi.responses import JSONResponse

        return JSONResponse({"detail": exc.detail}, status_code=exc.status_code)

    @app.get("/")
    async def serve_index():
        return FileResponse(index_file)
