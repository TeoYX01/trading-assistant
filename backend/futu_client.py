"""Futu OpenD client — per-user instances with graceful fallback."""

from typing import Optional


class FutuClient:
    def __init__(self, host: str = "127.0.0.1", port: int = 11111):
        self.host = host
        self.port = port
        self._quote_ctx = None
        self._trade_ctx = None
        self._connected = False

    @staticmethod
    def _to_futu_code(symbol: str) -> str:
        """Convert AAPL.US → US.AAPL for Futu API."""
        if "." in symbol:
            parts = symbol.split(".", 1)
            # Already Futu format (US.AAPL) if first part is 2-char market code
            if len(parts[0]) <= 3 and parts[0].isupper() and len(parts[1]) > 3:
                return symbol
            # App format: AAPL.US → US.AAPL
            return f"{parts[1]}.{parts[0]}"
        return symbol

    def connect(self) -> bool:
        try:
            from futu import OpenQuoteContext, OpenSecTradeContext, RET_OK
            self._quote_ctx = OpenQuoteContext(host=self.host, port=self.port)
            self._trade_ctx = OpenSecTradeContext(host=self.host, port=self.port)
            # Auto-detect real and paper account IDs
            self._real_acc_id = None
            self._paper_acc_id = None
            ret, accs = self._trade_ctx.get_acc_list()
            if ret == RET_OK:
                for _, row in accs.iterrows():
                    env = str(row.get("trd_env", "")).upper()
                    if env == "REAL" and self._real_acc_id is None:
                        self._real_acc_id = int(row["acc_id"])
                        print(f"[FutuClient] Real account: {self._real_acc_id} ({row.get('security_firm','?')})")
                    elif env == "SIMULATE" and self._paper_acc_id is None:
                        self._paper_acc_id = int(row["acc_id"])
                        print(f"[FutuClient] Paper account: {self._paper_acc_id}")
            self._connected = True
            return True
        except Exception as e:
            print(f"[FutuClient] Could not connect to OpenD at {self.host}:{self.port} — {e}")
            self._connected = False
            return False

    @property
    def connected(self) -> bool:
        return self._connected

    @staticmethod
    def _safe_float(val, default: float = 0.0) -> float:
        try:
            return float(val)
        except (ValueError, TypeError):
            return default

    def get_portfolio(self, paper: bool = False) -> Optional[dict]:
        if not self._connected or not self._trade_ctx:
            return None
        try:
            from futu import TrdEnv, RET_OK
            if paper:
                trd_env = TrdEnv.SIMULATE
                acc_id = self._paper_acc_id
            else:
                trd_env = TrdEnv.REAL
                acc_id = self._real_acc_id
            ret, data = self._trade_ctx.accinfo_query(trd_env=trd_env, acc_id=acc_id)
            if ret != RET_OK:
                print(f"[FutuClient] accinfo_query failed: {data}")
                return None
            ret2, pos = self._trade_ctx.position_list_query(trd_env=trd_env, acc_id=acc_id)
            holdings = []
            if ret2 == RET_OK:
                for _, row in pos.iterrows():
                    cost = self._safe_float(row.get("cost_price"))
                    current = self._safe_float(row.get("nominal_price"))
                    qty = self._safe_float(row.get("qty"))
                    pnl = self._safe_float(row.get("unrealized_pl", row.get("pl_val")))
                    mkt_val = self._safe_float(row.get("market_val", current * qty))
                    pnl_pct = (pnl / (cost * qty) * 100) if cost and qty else 0.0
                    mkt_prefix = row["code"].split(".")[0]
                    currency = {"US": "USD", "HK": "HKD", "SG": "SGD"}.get(mkt_prefix, "USD")
                    holdings.append({
                        "symbol": row["code"],
                        "name": row.get("stock_name", row["code"]),
                        "qty": int(qty),
                        "avg_cost": cost,
                        "current_price": current,
                        "market_value": mkt_val,
                        "unrealized_pnl": pnl,
                        "pnl_pct": pnl_pct,
                        "currency": currency,
                    })
            row0 = data.iloc[0]
            total = self._safe_float(row0.get("total_assets"))
            cash = self._safe_float(row0.get("cash"))
            day_pnl = self._safe_float(row0.get("realized_pl"))
            total_pnl = self._safe_float(row0.get("unrealized_pl"))
            return {
                "total_value": total,
                "day_pnl": day_pnl,
                "day_pnl_pct": (day_pnl / (total - day_pnl) * 100) if total != day_pnl else 0.0,
                "total_pnl": total_pnl,
                "total_pnl_pct": (total_pnl / (total - total_pnl) * 100) if total != total_pnl else 0.0,
                "cash": cash,
                "holdings": holdings,
            }
        except Exception as e:
            print(f"[FutuClient] portfolio error: {e}")
            return None

    def get_quotes(self, symbols: list[str]) -> Optional[list]:
        if not self._connected or not self._quote_ctx:
            return None
        try:
            from futu import SubType, RET_OK
            futu_symbols = [self._to_futu_code(s) for s in symbols]
            # Subscribe first (required before get_stock_quote)
            self._quote_ctx.subscribe(futu_symbols, [SubType.QUOTE], subscribe_push=False)
            ret, data = self._quote_ctx.get_stock_quote(futu_symbols)
            if ret != RET_OK:
                print(f"[FutuClient] get_stock_quote failed: {data}")
                return None
            results = []
            for _, row in data.iterrows():
                last = self._safe_float(row.get("last_price"))
                prev = self._safe_float(row.get("prev_close_price"))
                change = last - prev
                change_pct = (change / prev * 100) if prev else 0.0
                # Normalise US.AAPL → AAPL.US for frontend consistency
                code = row["code"]
                if "." in code:
                    mkt, ticker = code.split(".", 1)
                    code = f"{ticker}.{mkt}"
                results.append({
                    "symbol": code,
                    "name": row.get("name", row["code"]),
                    "price": last,
                    "change": round(change, 4),
                    "change_pct": round(change_pct, 2),
                    "volume": int(self._safe_float(row.get("volume"))),
                })
            return results
        except Exception as e:
            print(f"[FutuClient] quotes error: {e}")
            return None

    def close(self):
        try:
            if self._quote_ctx:
                self._quote_ctx.close()
            if self._trade_ctx:
                self._trade_ctx.close()
        except Exception:
            pass


# Per-user client cache (user_id -> FutuClient)
_clients: dict[int, FutuClient] = {}


def get_client_for_user(user_id: int, host: str, port: int) -> FutuClient:
    key = user_id
    existing = _clients.get(key)
    if existing and existing.host == host and existing.port == port and existing.connected:
        return existing
    if existing:
        existing.close()
    client = FutuClient(host=host, port=port)
    client.connect()
    _clients[key] = client
    return client
