"""Async client for the Financial Modeling Prep (FMP) API with a small TTL cache.

The client is intentionally thin: it forwards requests to FMP, injects the API
key, and caches successful responses in memory to avoid burning through the
(limited) request quota on the free plan.
"""
from __future__ import annotations

import time
from typing import Any

import httpx
from fastapi import HTTPException

from app.config import settings


class _TTLCache:
    """Minimal in-process cache. Fine for a single-worker dev/demo server."""

    def __init__(self, ttl: int) -> None:
        self._ttl = ttl
        self._store: dict[str, tuple[float, Any]] = {}

    def get(self, key: str) -> Any | None:
        item = self._store.get(key)
        if item is None:
            return None
        expires_at, value = item
        if time.time() > expires_at:
            self._store.pop(key, None)
            return None
        return value

    def set(self, key: str, value: Any) -> None:
        self._store[key] = (time.time() + self._ttl, value)


_cache = _TTLCache(settings.cache_ttl)


async def fmp_get(path: str, params: dict[str, Any] | None = None) -> Any:
    """GET a path on the FMP API (relative to the configured base URL).

    Results are cached by (path, params). Raises HTTPException on failure so the
    error surfaces cleanly to the frontend.
    """
    if not settings.fmp_api_key:
        raise HTTPException(
            status_code=503,
            detail=(
                "FMP_API_KEY is not configured. Set it in backend/.env "
                "(copy from .env.example) to fetch live market data."
            ),
        )

    params = dict(params or {})
    params["apikey"] = settings.fmp_api_key

    cache_key = f"{path}?{sorted((k, v) for k, v in params.items() if k != 'apikey')}"
    cached = _cache.get(cache_key)
    if cached is not None:
        return cached

    url = f"{settings.fmp_base_url}/{path.lstrip('/')}"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(url, params=params)
    except httpx.HTTPError as exc:  # network-level failure
        raise HTTPException(status_code=502, detail=f"Upstream request failed: {exc}") from exc

    if resp.status_code == 401:
        raise HTTPException(status_code=502, detail="FMP rejected the API key (401).")
    if resp.status_code == 429:
        raise HTTPException(status_code=429, detail="FMP rate limit reached. Try again shortly.")
    if resp.status_code >= 400:
        raise HTTPException(status_code=502, detail=f"FMP error {resp.status_code}.")

    data = resp.json()
    # FMP returns {"Error Message": ...} on some invalid requests.
    if isinstance(data, dict) and data.get("Error Message"):
        raise HTTPException(status_code=502, detail=data["Error Message"])

    _cache.set(cache_key, data)
    return data
