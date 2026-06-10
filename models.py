from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey, Index
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    """User model for tracking application users"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(255), unique=True, index=True)
    email = Column(String(255), unique=True, index=True)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    query_logs = relationship("QueryLog", back_populates="user")
    behavior_profile = relationship("UserBehaviorProfile", back_populates="user", uselist=False)
    
    __table_args__ = (
        Index('idx_user_username', 'username'),
        Index('idx_user_email', 'email'),
    )

class QueryLog(Base):
    """Log of all submitted queries with results"""
    __tablename__ = "query_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    query_text = Column(Text)
    query_type = Column(String(50))  # SELECT, INSERT, UPDATE, DELETE, etc.
    risk_score = Column(Float)
    action_taken = Column(String(50))  # ALLOWED, BLOCKED, WARNED
    reason = Column(Text)  # Why this action was taken
    
    # Features extracted
    tables_accessed = Column(String(1000))  # JSON string of tables
    has_union = Column(Boolean, default=False)
    has_subquery = Column(Boolean, default=False)
    has_dangerous_keywords = Column(Boolean, default=False)
    is_anomalous = Column(Boolean, default=False)
    
    # Timing
    submitted_at = Column(DateTime, default=datetime.utcnow, index=True)
    processed_at = Column(DateTime, default=datetime.utcnow)
    
    # Database result
    execution_status = Column(String(50))  # SUCCESS, BLOCKED, TIMEOUT, ERROR
    execution_time_ms = Column(Float, nullable=True)
    rows_affected = Column(Integer, nullable=True)
    
    # Relationship
    user = relationship("User", back_populates="query_logs")
    
    __table_args__ = (
        Index('idx_query_user_id', 'user_id'),
        Index('idx_query_submitted_at', 'submitted_at'),
        Index('idx_query_risk_score', 'risk_score'),
        Index('idx_query_action_taken', 'action_taken'),
    )

class Alert(Base):
    """Security alerts for suspicious activities"""
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    query_log_id = Column(Integer, ForeignKey("query_logs.id"), index=True)
    
    alert_type = Column(String(100))  # SQL_INJECTION, ANOMALY, RATE_LIMIT, etc.
    severity = Column(String(50))  # LOW, MEDIUM, HIGH, CRITICAL
    message = Column(Text)
    is_resolved = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    resolved_at = Column(DateTime, nullable=True)
    
    __table_args__ = (
        Index('idx_alert_user_id', 'user_id'),
        Index('idx_alert_created_at', 'created_at'),
        Index('idx_alert_severity', 'severity'),
    )

class UserBehaviorProfile(Base):
    """Tracks user behavior for anomaly detection"""
    __tablename__ = "user_behavior_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, index=True)
    
    avg_queries_per_minute = Column(Float, default=0.0)
    max_queries_seen = Column(Integer, default=0)
    common_tables = Column(String(1000))  # JSON string
    common_query_types = Column(String(500))  # JSON string: SELECT, INSERT, etc.
    common_keywords = Column(String(1000))  # JSON string
    
    total_queries = Column(Integer, default=0)
    suspicious_queries = Column(Integer, default=0)
    
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    profile_created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="behavior_profile")

class BlacklistEntry(Base):
    """Blacklist for specific users or patterns"""
    __tablename__ = "blacklist_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    entry_type = Column(String(50))  # USER, PATTERN, IP_ADDRESS
    value = Column(String(500), unique=True, index=True)
    reason = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

class WhitelistEntry(Base):
    """Whitelist for trusted queries/users"""
    __tablename__ = "whitelist_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    entry_type = Column(String(50))  # USER, PATTERN, QUERY_HASH
    value = Column(String(500), unique=True, index=True)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

class RateLimitEntry(Base):
    """Track rate limit violations"""
    __tablename__ = "rate_limit_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    query_count = Column(Integer, default=0)
    window_start = Column(DateTime, index=True)
    window_end = Column(DateTime)
    is_exceeded = Column(Boolean, default=False)
