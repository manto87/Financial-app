"""Domain logic: turn raw FMP responses into the shapes the frontend needs."""
from __future__ import annotations

import asyncio
from typing import Any

from app.services.fmp_client import fmp_get


async def search_symbols(query: str, limit: int = 10) -> list[dict[str, Any]]:
    data = await fmp_get("search", {"query": query, "limit": limit})
    return [
        {
            "symbol": r.get("symbol"),
            "name": r.get("name"),
            "exchange": r.get("exchangeShortName") or r.get("stockExchange"),
            "currency": r.get("currency"),
        }
        for r in (data or [])
        if r.get("symbol")
    ]


async def get_profile(symbol: str) -> dict[str, Any]:
    data = await fmp_get(f"profile/{symbol}")
    if not data:
        return {}
    return data[0]


async def get_quote(symbol: str) -> dict[str, Any]:
    data = await fmp_get(f"quote/{symbol}")
    if not data:
        return {}
    return data[0]


async def get_key_metrics(symbol: str, period: str = "annual", limit: int = 12) -> list[dict[str, Any]]:
    return await fmp_get(f"key-metrics/{symbol}", {"period": period, "limit": limit}) or []


async def get_ratios(symbol: str, period: str = "annual", limit: int = 12) -> list[dict[str, Any]]:
    return await fmp_get(f"ratios/{symbol}", {"period": period, "limit": limit}) or []


async def get_financial_growth(symbol: str, period: str = "annual", limit: int = 12) -> list[dict[str, Any]]:
    return await fmp_get(f"financial-growth/{symbol}", {"period": period, "limit": limit}) or []


_STATEMENT_PATHS = {
    "income": "income-statement",
    "balance": "balance-sheet-statement",
    "cashflow": "cash-flow-statement",
}


async def get_statement(
    symbol: str, statement: str, period: str = "annual", limit: int = 12
) -> list[dict[str, Any]]:
    path = _STATEMENT_PATHS.get(statement)
    if path is None:
        raise ValueError(f"Unknown statement type: {statement}")
    data = await fmp_get(f"{path}/{symbol}", {"period": period, "limit": limit}) or []
    # FMP returns most-recent first; the frontend charts read oldest -> newest.
    return list(reversed(data))


async def get_dividends(symbol: str) -> dict[str, Any]:
    data = await fmp_get(f"historical-price-full/stock_dividend/{symbol}")
    history = (data or {}).get("historical", []) if isinstance(data, dict) else []
    return {"symbol": symbol, "history": history}


async def get_price_history(symbol: str, days: int = 365) -> list[dict[str, Any]]:
    data = await fmp_get(
        f"historical-price-full/{symbol}",
        {"timeseries": days},
    )
    history = (data or {}).get("historical", []) if isinstance(data, dict) else []
    return [
        {"date": r.get("date"), "close": r.get("close"), "volume": r.get("volume")}
        for r in reversed(history)
    ]


async def get_overview(symbol: str) -> dict[str, Any]:
    """Fetch the core datasets for a company dashboard in parallel."""
    profile, quote, metrics, growth = await asyncio.gather(
        get_profile(symbol),
        get_quote(symbol),
        get_key_metrics(symbol, limit=1),
        get_financial_growth(symbol, limit=1),
    )
    latest_metrics = metrics[0] if metrics else {}
    latest_growth = growth[0] if growth else {}
    return {
        "profile": profile,
        "quote": quote,
        "metrics": latest_metrics,
        "growth": latest_growth,
    }
