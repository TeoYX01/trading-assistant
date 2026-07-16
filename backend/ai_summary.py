"""Generate AI market summaries using Claude."""

import os
import anthropic

_PLACEHOLDER = "sk-ant-..."


def _key_is_set() -> str | None:
    key = os.getenv("ANTHROPIC_API_KEY", "")
    return key if key and key != _PLACEHOLDER else None


def generate_market_summary(market_data: dict) -> str:
    api_key = _key_is_set()
    if not api_key:
        return "Add a valid ANTHROPIC_API_KEY to backend/.env to enable AI market summaries."

    indices = market_data.get("indices", [])
    sectors = market_data.get("sector_performance", [])
    watchlist = market_data.get("watchlist", [])

    indices_text = "\n".join(
        f"  {i['name']}: {i['price']:,.2f} ({'+' if i['change_pct'] >= 0 else ''}{i['change_pct']:.2f}%)"
        for i in indices
    )
    sector_text = "\n".join(
        f"  {s['sector']}: {'+' if s['change_pct'] >= 0 else ''}{s['change_pct']:.2f}%"
        for s in sectors
    )
    movers = sorted(watchlist, key=lambda x: abs(x["change_pct"]), reverse=True)[:4]
    movers_text = "\n".join(
        f"  {m['name']} ({m['symbol']}): {'+' if m['change_pct'] >= 0 else ''}{m['change_pct']:.2f}%"
        for m in movers
    )

    prompt = f"""You are a concise financial market analyst. Write a 3-4 sentence market summary based on the data below.
Focus on the overall tone (risk-on/risk-off), key sector rotation, and notable individual movers.
Be factual and direct — no fluff, no disclaimers.

INDEX PERFORMANCE:
{indices_text}

SECTOR PERFORMANCE:
{sector_text}

TOP MOVERS (WATCHLIST):
{movers_text}
"""

    try:
        client = anthropic.Anthropic(api_key=api_key)
        message = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=256,
            messages=[{"role": "user", "content": prompt}],
        )
        return message.content[0].text
    except anthropic.AuthenticationError:
        return "Invalid ANTHROPIC_API_KEY — check backend/.env."
    except Exception as e:
        return f"AI summary unavailable: {e}"


def generate_portfolio_insight(portfolio: dict) -> str:
    api_key = _key_is_set()
    if not api_key:
        return "Add a valid ANTHROPIC_API_KEY to backend/.env to enable AI portfolio insights."

    holdings = portfolio.get("holdings", [])
    total_value = portfolio.get("total_value", 0)
    day_pnl = portfolio.get("day_pnl", 0)
    total_pnl = portfolio.get("total_pnl", 0)

    holdings_text = "\n".join(
        f"  {h['name']} ({h['symbol']}): {h['qty']} shares, P&L {'+' if h['unrealized_pnl'] >= 0 else ''}{h['unrealized_pnl']:.2f} ({'+' if h['pnl_pct'] >= 0 else ''}{h['pnl_pct']:.2f}%)"
        for h in holdings
    )

    prompt = f"""You are a portfolio advisor. Write 2-3 sentences of insight about the portfolio below.
Highlight concentration risk, best/worst performers, and one actionable observation.
Be direct and specific — no generic advice.

PORTFOLIO TOTAL: ${total_value:,.2f}
TODAY'S P&L: ${day_pnl:+,.2f}
TOTAL UNREALIZED P&L: ${total_pnl:+,.2f}

HOLDINGS:
{holdings_text}
"""

    try:
        client = anthropic.Anthropic(api_key=api_key)
        message = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=200,
            messages=[{"role": "user", "content": prompt}],
        )
        return message.content[0].text
    except anthropic.AuthenticationError:
        return "Invalid ANTHROPIC_API_KEY — check backend/.env."
    except Exception as e:
        return f"AI insight unavailable: {e}"
