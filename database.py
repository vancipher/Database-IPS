from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import NullPool
from config import settings
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

# Create database engine
database_url = settings.DATABASE_URL
if database_url.startswith("postgresql"):
    try:
        engine = create_engine(
            database_url,
            echo=settings.DEBUG,
            poolclass=NullPool if settings.DEBUG else None,
            connect_args={"connect_timeout": 10},
        )
    except Exception as exc:
        logger.warning(f"Falling back to SQLite because PostgreSQL is unavailable: {exc}")
        database_url = "sqlite:///./defense_agent.db"
        engine = create_engine(
            database_url,
            echo=settings.DEBUG,
            connect_args={"check_same_thread": False},
        )
else:
    engine = create_engine(
        database_url,
        echo=settings.DEBUG,
        poolclass=NullPool if settings.DEBUG else None,
        connect_args={"check_same_thread": False} if database_url.startswith("sqlite") else {},
    )

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db() -> Session:
    """Dependency for getting database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Initialize database - create all tables"""
    from models import Base
    Base.metadata.create_all(bind=engine)
    logger.info("Database initialized successfully")

def drop_db():
    """Drop all tables - use with caution"""
    from models import Base
    Base.metadata.drop_all(bind=engine)
    logger.warning("All database tables dropped")
