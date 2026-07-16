# Architecture Decision Records — Trading Assistant

## ADR-001: Frontend Framework
**Decision:** React 18 + Vite + TypeScript  
**Alternatives considered:** CDN-only HTML, Python Jinja2 templates  
**Reason:** Google Finance-style UI requires component composition, client-side routing, and data fetching patterns that are impractical in a single HTML file. Vite gives fast HMR during development. TypeScript catches API shape mismatches early.  
**Trade-off:** Requires Node.js installation; adds a build step.

---

## ADR-002: Authentication Strategy
**Decision:** Email + password with JWT (python-jose, passlib bcrypt)  
**Alternatives considered:** Google OAuth, session cookies  
**Reason:** Self-contained — no external OAuth provider needed, no server-side session storage, stateless JWT works well with FastAPI dependency injection. Bcrypt is the industry standard for password hashing.  
**Trade-off:** No "forgot password" flow out of the box; tokens cannot be revoked without a denylist.  
**Future:** Add Google OAuth as a second login option; add token refresh endpoint.

---

## ADR-003: Database
**Decision:** SQLite via SQLAlchemy ORM  
**Alternatives considered:** PostgreSQL, MongoDB  
**Reason:** Single-user-machine deployment needs zero extra services. SQLite is sufficient for tens of users and gigabytes of data. SQLAlchemy makes migrating to PostgreSQL later trivial (swap connection string only).  
**Trade-off:** No concurrent writes at scale; not suitable for >100 simultaneous users.  
**Migration path:** Change `DATABASE_URL` in `.env` to a PostgreSQL URL — no code changes needed.

---

## ADR-004: Per-User Futu Connection
**Decision:** Each user stores their own Futu OpenD host/port; backend spawns a FutuClient per authenticated user  
**Alternatives considered:** Single shared Futu account for all users  
**Reason:** Users have separate Moo Moo accounts with different portfolios. A shared account would expose one user's trades to another and has no meaningful multi-user story.  
**Trade-off:** Each user must install and run Futu OpenD locally; the backend maintains N open connections.  
**Security note:** Futu credentials (host/port only — no passwords) stored in plain SQLite. OpenD handles its own auth locally; the host/port are not sensitive.

---

## ADR-005: AI Summary Approach
**Decision:** Claude Sonnet 4.6 called server-side on each `/api/market` and `/api/portfolio` fetch  
**Alternatives considered:** Client-side streaming, cached summaries, no AI  
**Reason:** Server-side keeps the API key secret. Sonnet 4.6 gives high-quality 3-4 sentence summaries fast enough for a 60-second refresh cycle. No caching needed at this scale.  
**Trade-off:** ~1-2s latency added to each data fetch; cost scales with refresh frequency.  
**Future:** Cache summaries with a 5-minute TTL to reduce API calls and latency.

---

## ADR-006: Mock Data Fallback
**Decision:** `DATA_MODE=mock` env var enables full mock data without OpenD running  
**Reason:** Allows the app to be demoed, developed, and tested without a Futu account or running OpenD. Reduces onboarding friction.  
**Trade-off:** Mock data is static; does not reflect real market conditions.

---

## ADR-007: UI Design Reference
**Decision:** Google Finance color language + layout  
- Background: dark gray (#030712 / gray-950)  
- Gains: green (#16a34a / green-600)  
- Losses: red (#dc2626 / red-600)  
- Cards: gray-900 with gray-800 border  
- Font: system-ui / Inter  
- Layout: left sidebar (market) + right main area (portfolio) on desktop; stacked on mobile  
**Reason:** Familiar to users of Google Finance; clean, scannable, and data-dense without feeling cluttered.
