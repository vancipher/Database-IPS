from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# Request/Response Models

class QuerySubmissionRequest(BaseModel):
    """Request to submit a query for protection"""
    user_id: int
    query_text: str = Field(..., min_length=1, max_length=10000)

class QuerySubmissionResponse(BaseModel):
    """Response after query submission"""
    query_id: int
    user_id: int
    action: str  # ALLOWED, BLOCKED, WARNED
    risk_score: float
    reason: str
    details: Dict[str, Any]
    timestamp: datetime

class UserCreate(BaseModel):
    """Create new user"""
    username: str
    email: str
    is_admin: bool = False

class UserResponse(BaseModel):
    """User response"""
    id: int
    username: str
    email: str
    is_admin: bool
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class QueryLogResponse(BaseModel):
    """Query log response"""
    id: int
    user_id: int
    query_text: str
    query_type: str
    risk_score: float
    action_taken: str
    reason: str
    submitted_at: datetime
    
    class Config:
        from_attributes = True

class AlertResponse(BaseModel):
    """Alert response"""
    id: int
    user_id: int
    alert_type: str
    severity: str
    message: str
    is_resolved: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class QueryLogFilterRequest(BaseModel):
    """Filter query logs"""
    user_id: Optional[int] = None
    action_taken: Optional[str] = None  # ALLOWED, BLOCKED, WARNED
    risk_score_min: Optional[float] = 0
    risk_score_max: Optional[float] = 100
    hours_ago: Optional[int] = 24  # Last N hours
    limit: int = 100

class AlertFilterRequest(BaseModel):
    """Filter alerts"""
    user_id: Optional[int] = None
    severity: Optional[str] = None  # LOW, MEDIUM, HIGH, CRITICAL
    is_resolved: Optional[bool] = None
    hours_ago: Optional[int] = 24
    limit: int = 100

class BlacklistEntryRequest(BaseModel):
    """Add to blacklist"""
    username: str
    reason: str

class WhitelistEntryRequest(BaseModel):
    """Add to whitelist"""
    username: str
    description: str = ""

class BehaviorProfileResponse(BaseModel):
    """User behavior profile"""
    user_id: int
    avg_queries_per_minute: float
    max_queries_seen: int
    common_query_types: List[str]
    common_tables: List[str]
    total_queries: int
    suspicious_queries: int
    last_updated: datetime
    
    class Config:
        from_attributes = True

class DashboardStatsResponse(BaseModel):
    """Dashboard statistics"""
    total_users: int
    total_queries: int
    total_alerts: int
    blocked_queries_24h: int
    warned_queries_24h: int
    allowed_queries_24h: int
    high_risk_users: List[Dict[str, Any]]
    recent_alerts: List[AlertResponse]
    query_distribution: Dict[str, int]  # Distribution by action
