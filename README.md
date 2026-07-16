# Trading Assistant

A Google Finance-style trading dashboard with multi-user login, portfolio tracking, AI-powered market summaries, and Futu/Moo Moo integration.

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 20+ — download from https://nodejs.org/en/download (LTS version)

### 1. Backend

```bash
# In the trading-assistant/ folder:
start-backend.bat
```

This will:
- Install Python dependencies
- Create `backend/.env` from the example (first run only)
- Start the API at http://localhost:8000

**Then edit `backend/.env`:**
```
ANTHROPIC_API_KEY=sk-ant-...     # Get from console.anthropic.com
JWT_SECRET=some-random-secret    # Any long random string
DATA_MODE=mock                   # Use "live" once OpenD is running
```

### 2. Frontend

```bash
# In a second terminal:
start-frontend.bat
```

This will:
- Install Node.js dependencies (first run only)
- Start the app at http://localhost:5173

Open http://localhost:5173 in your browser, register an account, and you're in.

---

## Connecting Futu / Moo Moo (live data)

1. Download **Futu OpenD** from https://www.futunn.com/download/OpenD
2. Install and run OpenD, log in with your Moo Moo account
3. In the app, go to **Settings** (⚙ top right) and enter your OpenD host/port (default: `127.0.0.1:11111`)
4. Click **Test connection** to verify
5. Change `DATA_MODE=live` in `backend/.env` and restart the backend

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Get JWT token |
| GET | `/api/me` | ✓ | Current user info |
| PUT | `/api/me/futu` | ✓ | Save OpenD settings |
| GET | `/api/me/futu/test` | ✓ | Test OpenD connection |
| GET | `/api/portfolio` | ✓ | Portfolio + AI insight |
| GET | `/api/market` | ✓ | Market data + AI summary |
| GET | `/api/status` | — | App status |

---

## Features
- Multi-user login with JWT auth
- Portfolio overview: total value, cash, unrealized P&L, sortable holdings table
- Market panel: indices, watchlist, sector performance bar chart
- AI-generated market summary and portfolio insight (Claude Sonnet 4.6)
- Mock data fallback — works without OpenD running
- Auto-refresh every 60 seconds
- Responsive layout (mobile tabs / desktop side-by-side)
