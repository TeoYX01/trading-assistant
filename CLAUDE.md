# Trading Assistant — CLAUDE.md

## Project Overview
A Google Finance-style trading assistant web app with multi-user login, per-user Futu/Moo Moo API integration, portfolio display, real-time market data, and Claude-powered AI summaries.

## Stack
- **Backend:** Python, FastAPI, SQLite (SQLAlchemy), JWT auth (python-jose + passlib), futu-api, Anthropic SDK
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Recharts, React Router, Axios
- **AI:** Claude Sonnet 4.6 (`claude-sonnet-4-6`) for market summaries and portfolio insights
- **Market data:** Futu OpenD (per-user, local gateway) with mock data fallback

## Project Structure
```
trading-assistant/
├── backend/           # FastAPI app
│   ├── main.py        # Routes and app entry point
│   ├── auth.py        # JWT + bcrypt password auth
│   ├── models.py      # SQLAlchemy User model
│   ├── database.py    # SQLite engine and session
│   ├── schemas.py     # Pydantic request/response schemas
│   ├── futu_client.py # Per-user Futu OpenD wrapper
│   ├── ai_summary.py  # Claude API calls
│   ├── mock_data.py   # Sample data for demo/dev
│   └── .env           # Local secrets (gitignored)
├── frontend/          # React + Vite app
│   └── src/
│       ├── context/   # AuthContext (JWT storage)
│       ├── pages/     # Login, Register, Dashboard, Settings
│       └── components/# MarketPanel, PortfolioPanel, SectorChart
├── DECISIONS.md       # Architecture Decision Records
└── CLAUDE.md          # This file
```

## Running Locally

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # then fill in ANTHROPIC_API_KEY and JWT_SECRET
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # runs on http://localhost:5173
```

## Environment Variables (backend/.env)
| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes (for AI) | Claude API key |
| `JWT_SECRET` | Yes | Random secret for signing tokens |
| `DATA_MODE` | No | `mock` (default) or `live` |
| `FUTU_HOST` | No | Default OpenD host (127.0.0.1) |
| `FUTU_PORT` | No | Default OpenD port (11111) |

## Key Conventions
- **Auth:** All `/api/*` endpoints except `/api/status`, `/api/auth/register`, `/api/auth/login` require `Authorization: Bearer <token>` header
- **Per-user Futu:** Each user stores their own OpenD host/port in the DB; `futu_client.py` creates a client per user, not a singleton
- **Mock fallback:** If `DATA_MODE=mock` or OpenD is unreachable, mock data from `mock_data.py` is returned transparently
- **AI calls:** Made server-side on every market/portfolio fetch; API key never sent to frontend
- **DB:** SQLite file at `backend/trading.db` (gitignored); swap `DATABASE_URL` in `.env` for PostgreSQL with no code changes

## UI Design
- Dark theme: `bg-gray-950` background, `gray-900` cards
- Gains: `green-600` (#16a34a), Losses: `red-600` (#dc2626)
- Two-column layout: market sidebar (left) + portfolio main area (right)
- Auto-refreshes every 60 seconds

## Futu OpenD Setup (per user)
1. Download OpenD from Futu's developer portal (futubull.com/api)
2. Run OpenD and log in with your Moo Moo account
3. In the app Settings page, enter your OpenD host/port and click "Connect"

## Out of Scope (for now)
- Trade execution (buy/sell orders)
- Real-time WebSocket price streaming
- Google OAuth login
- Password reset flow
- News feed
