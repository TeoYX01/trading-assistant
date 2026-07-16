from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    futu_host = Column(String, default="127.0.0.1")
    futu_port = Column(Integer, default=11111)
    created_at = Column(DateTime, default=datetime.utcnow)
