from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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
