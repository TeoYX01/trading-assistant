"""Mock data used when DATA_MODE=mock (OpenD not running)."""

MOCK_PORTFOLIO = {
    "total_value": 52430.50,
    "day_pnl": 312.80,
    "day_pnl_pct": 0.60,
    "total_pnl": 4230.50,
    "total_pnl_pct": 8.77,
    "cash": 8200.00,
    "holdings": [
        {"symbol": "AAPL.US", "name": "Apple Inc.", "qty": 20, "avg_cost": 172.50,
         "current_price": 189.30, "market_value": 3786.00, "unrealized_pnl": 336.00, "pnl_pct": 9.74, "currency": "USD"},
        {"symbol": "NVDA.US", "name": "NVIDIA Corp.", "qty": 10, "avg_cost": 420.00,
         "current_price": 875.40, "market_value": 8754.00, "unrealized_pnl": 4554.00, "pnl_pct": 108.43, "currency": "USD"},
        {"symbol": "TSLA.US", "name": "Tesla Inc.", "qty": 15, "avg_cost": 240.00,
         "current_price": 178.20, "market_value": 2673.00, "unrealized_pnl": -927.00, "pnl_pct": -25.75, "currency": "USD"},
        {"symbol": "MSFT.US", "name": "Microsoft Corp.", "qty": 12, "avg_cost": 310.00,
         "current_price": 415.60, "market_value": 4987.20, "unrealized_pnl": 1267.20, "pnl_pct": 34.07, "currency": "USD"},
        {"symbol": "GOOGL.US", "name": "Alphabet Inc.", "qty": 8, "avg_cost": 135.00,
         "current_price": 172.80, "market_value": 1382.40, "unrealized_pnl": 302.40, "pnl_pct": 28.00, "currency": "USD"},
    ],
}

MOCK_MARKET = {
    "indices": [
        {"name": "S&P 500", "symbol": "SPX", "price": 5487.03, "change": 18.42, "change_pct": 0.34},
        {"name": "NASDAQ", "symbol": "IXIC", "price": 17857.02, "change": -12.50, "change_pct": -0.07},
        {"name": "Dow Jones", "symbol": "DJI", "price": 39118.86, "change": 211.02, "change_pct": 0.54},
    ],
    "watchlist": [
        {"symbol": "AAPL.US", "name": "Apple", "price": 189.30, "change": 1.20, "change_pct": 0.64, "volume": 48_200_000},
        {"symbol": "NVDA.US", "name": "NVIDIA", "price": 875.40, "change": 23.80, "change_pct": 2.80, "volume": 31_400_000},
        {"symbol": "TSLA.US", "name": "Tesla", "price": 178.20, "change": -4.30, "change_pct": -2.35, "volume": 92_100_000},
        {"symbol": "MSFT.US", "name": "Microsoft", "price": 415.60, "change": 2.10, "change_pct": 0.51, "volume": 18_900_000},
        {"symbol": "AMZN.US", "name": "Amazon", "price": 185.70, "change": 3.40, "change_pct": 1.87, "volume": 27_300_000},
        {"symbol": "META.US", "name": "Meta", "price": 503.20, "change": -1.90, "change_pct": -0.38, "volume": 12_400_000},
    ],
    "sector_performance": [
        {"sector": "Technology", "change_pct": 1.2},
        {"sector": "Healthcare", "change_pct": 0.4},
        {"sector": "Financials", "change_pct": 0.7},
        {"sector": "Energy", "change_pct": -0.8},
        {"sector": "Consumer Disc.", "change_pct": -0.3},
        {"sector": "Utilities", "change_pct": 0.1},
    ],
}
