from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.services import stocks

router = APIRouter(prefix="/api", tags=["stocks"])


@router.get("/search")
async def search(query: str = Query(..., min_length=1), limit: int = 10):
    return await stocks.search_symbols(query, limit)


@router.get("/stocks/{symbol}/overview")
async def overview(symbol: str):
    data = await stocks.get_overview(symbol.upper())
    if not data.get("profile") and not data.get("quote"):
        raise HTTPException(status_code=404, detail=f"No data found for '{symbol}'.")
    return data


@router.get("/stocks/{symbol}/quote")
async def quote(symbol: str):
    return await stocks.get_quote(symbol.upper())


@router.get("/stocks/{symbol}/financials")
async def financials(
    symbol: str,
    statement: str = Query("income", pattern="^(income|balance|cashflow)$"),
    period: str = Query("annual", pattern="^(annual|quarter)$"),
    limit: int = Query(12, ge=1, le=40),
):
    try:
        return await stocks.get_statement(symbol.upper(), statement, period, limit)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/stocks/{symbol}/metrics")
async def metrics(
    symbol: str,
    period: str = Query("annual", pattern="^(annual|quarter)$"),
    limit: int = Query(12, ge=1, le=40),
):
    key_metrics, ratios, growth = (
        await stocks.get_key_metrics(symbol.upper(), period, limit),
        await stocks.get_ratios(symbol.upper(), period, limit),
        await stocks.get_financial_growth(symbol.upper(), period, limit),
    )
    return {"keyMetrics": key_metrics, "ratios": ratios, "growth": growth}


@router.get("/stocks/{symbol}/dividends")
async def dividends(symbol: str):
    return await stocks.get_dividends(symbol.upper())


@router.get("/stocks/{symbol}/price-history")
async def price_history(symbol: str, days: int = Query(365, ge=5, le=3650)):
    return await stocks.get_price_history(symbol.upper(), days)
