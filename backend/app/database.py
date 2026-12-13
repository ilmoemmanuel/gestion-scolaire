import os

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# PostgreSQL en production ; SQLite uniquement pour le développement rapide et les tests.
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./dev.db")
_sqlite = DATABASE_URL.startswith("sqlite")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if _sqlite else {})
SessionLocal = sessionmaker(bind=engine, autoflush=False)

if _sqlite:
    @event.listens_for(engine, "connect")
    def _activer_cles_etrangeres(conn, _):
        conn.execute("PRAGMA foreign_keys=ON")


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
