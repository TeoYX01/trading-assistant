"""Trading Assistant — FastAPI backend."""

import os
import logging
import traceback
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, Depends, HTTPException, status, Request, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

# Write all unhandled errors to error.log with full tracebacks
logging.basicConfig(
    filename="error.log",
    level=logging.ERROR,
    format="%(asctime)s %(levelname)s %(message)s",
)

from database import engine, get_db
import models
from models import User
from schemas import UserCreate, UserLogin, Token, UserOut, FutuSettings
from auth import hash_password, verify_password, create_token, get_current_user
from mock_data import MOCK_PORTFOLIO, MOCK_MARKET
from futu_client import get_client_for_user
from ai_summary import generate_market_summary, generate_portfolio_insight

# Create DB tables on startup
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Trading Assistant API")


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    tb = traceback.format_exc()
    logging.error(f"{request.method} {request.url.path}\n{tb}")
    return JSONResponse(status_code=500, content={"detail": str(exc)})


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_MODE = os.getenv("DATA_MODE", "mock")


# ── Auth ──────────────────────────────────────────────────────────────────────

@app.post("/api/auth/register", response_model=Token)
def register(body: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=body.email, hashed_password=hash_password(body.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return Token(access_token=create_token(user.id))


@app.post("/api/auth/login", response_model=Token)
def login(body: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return Token(access_token=create_token(user.id))


# ── User ──────────────────────────────────────────────────────────────────────

@app.get("/api/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user


@app.put("/api/me/futu", response_model=UserOut)
def update_futu_settings(
    body: FutuSettings,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.futu_host = body.futu_host
    current_user.futu_port = body.futu_port
    db.commit()
    db.refresh(current_user)
    return current_user


@app.get("/api/me/futu/test")
def test_futu_connection(current_user: User = Depends(get_current_user)):
    client = get_client_for_user(current_user.id, current_user.futu_host, current_user.futu_port)
    return {"connected": client.connected, "host": current_user.futu_host, "port": current_user.futu_port}


# ── Market & Portfolio ────────────────────────────────────────────────────────

def _use_mock(current_user: User) -> bool:
    if DATA_MODE == "mock":
        return True
    client = get_client_for_user(current_user.id, current_user.futu_host, current_user.futu_port)
    return not client.connected


@app.get("/api/portfolio")
def portfolio(
    current_user: User = Depends(get_current_user),
    trd_env: str = Query(default="real", pattern="^(real|paper)$"),
):
    paper = trd_env == "paper"
    if _use_mock(current_user):
        data = MOCK_PORTFOLIO
    else:
        client = get_client_for_user(current_user.id, current_user.futu_host, current_user.futu_port)
        data = client.get_portfolio(paper=paper) or MOCK_PORTFOLIO

    insight = generate_portfolio_insight(data)
    return {**data, "ai_insight": insight, "is_mock": _use_mock(current_user), "trd_env": trd_env}


@app.get("/api/market")
def market(current_user: User = Depends(get_current_user)):
    mock = _use_mock(current_user)
    if mock:
        data = MOCK_MARKET
    else:
        symbols = [w["symbol"] for w in MOCK_MARKET["watchlist"]]
        client = get_client_for_user(current_user.id, current_user.futu_host, current_user.futu_port)
        live_quotes = client.get_quotes(symbols)
        data = {**MOCK_MARKET, "watchlist": live_quotes or MOCK_MARKET["watchlist"]}

    summary = generate_market_summary(data)
    return {**data, "ai_summary": summary, "is_mock": mock}


@app.get("/api/status")
def status():
    return {
        "mode": DATA_MODE,
        "ai_enabled": bool(os.getenv("ANTHROPIC_API_KEY")),
    }
