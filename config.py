from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # Database
    DATABASE_URL: str = "postgresql://postgres:password@localhost:5432/defense_agent_db"
    
    # API
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    DEBUG: bool = True
    
    # Security thresholds
    BLOCK_SCORE_THRESHOLD: int = 70
    WARN_SCORE_THRESHOLD: int = 30
    
    # Rate limiting
    ENABLE_RATE_LIMITING: bool = True
    RATE_LIMIT_QUERIES_PER_MINUTE: int = 100
    
    # Anomaly detection
    ENABLE_ANOMALY_DETECTION: bool = True
    ANOMALY_DETECTION_WINDOW_MINUTES: int = 5
    
    # Query configuration
    QUERY_TIMEOUT_SECONDS: int = 30
    MAX_QUERY_LENGTH: int = 10000
    
    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "logs/agent.log"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
