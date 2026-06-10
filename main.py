from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Optional
from pathlib import Path
import logging
import json

from config import settings
from database import get_db, init_db
from defense_agent import DefenseAgent
from schemas import (
    QuerySubmissionRequest, QuerySubmissionResponse, UserCreate, UserResponse,
    QueryLogResponse, AlertResponse, QueryLogFilterRequest, AlertFilterRequest,
    BlacklistEntryRequest, WhitelistEntryRequest, DashboardStatsResponse,
    BehaviorProfileResponse
)
from models import User, QueryLog, Alert, UserBehaviorProfile, BlacklistEntry, WhitelistEntry

# Configure logging
logging.basicConfig(
    level=settings.LOG_LEVEL,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(settings.LOG_FILE),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Autonomous Database Defense Agent",
    description="Security middleware for database query protection",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize defense agent
defense_agent = DefenseAgent()

# Initialize database
@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    init_db()
    logger.info("Application startup - Database initialized")

# ============================================================================
# USER MANAGEMENT ENDPOINTS
# ============================================================================

@app.post("/api/users", response_model=UserResponse)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """Create a new user in the system"""
    # Check if user already exists
    existing_user = db.query(User).filter(
        (User.username == user.username) | (User.email == user.email)
    ).first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    db_user = User(
        username=user.username,
        email=user.email,
        is_admin=user.is_admin
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    logger.info(f"New user created: {user.username}")
    return db_user

@app.get("/api/users", response_model=List[UserResponse])
def list_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """List all users"""
    users = db.query(User).offset(skip).limit(limit).all()
    return users

@app.get("/api/users/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    """Get user details"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ============================================================================
# CORE QUERY PROTECTION ENDPOINT
# ============================================================================

@app.post("/api/query", response_model=QuerySubmissionResponse)
def submit_query(request: QuerySubmissionRequest, db: Session = Depends(get_db)):
    """
    Submit a SQL query for protection and analysis
    
    This is the main endpoint where queries are intercepted and analyzed
    before reaching the actual database.
    """
    logger.info(f"Query submission from user {request.user_id}")
    
    # Validate query length
    if len(request.query_text) > settings.MAX_QUERY_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Query exceeds maximum length of {settings.MAX_QUERY_LENGTH}"
        )
    
    # Execute protection workflow
    action, risk_score, details, reason = defense_agent.execute_query_protection(
        db, request.user_id, request.query_text
    )
    
    # Get the query log that was created
    query_log = db.query(QueryLog).filter(
        QueryLog.user_id == request.user_id
    ).order_by(QueryLog.id.desc()).first()
    
    logger.info(f"Query {action.value} - Risk Score: {risk_score:.2f} - User: {request.user_id}")
    
    return QuerySubmissionResponse(
        query_id=query_log.id if query_log else 0,
        user_id=request.user_id,
        action=action.value,
        risk_score=risk_score,
        reason=reason,
        details=details,
        timestamp=datetime.utcnow()
    )

# ============================================================================
# QUERY LOGS ENDPOINTS
# ============================================================================

@app.get("/api/logs", response_model=List[QueryLogResponse])
def get_logs(
    user_id: Optional[int] = Query(None),
    action_taken: Optional[str] = Query(None),
    risk_min: Optional[float] = Query(0),
    risk_max: Optional[float] = Query(100),
    hours_ago: Optional[int] = Query(24),
    limit: int = Query(100),
    db: Session = Depends(get_db)
):
    """
    Retrieve query logs with optional filtering
    
    Parameters:
    - user_id: Filter by user
    - action_taken: Filter by action (ALLOWED, BLOCKED, WARNED)
    - risk_min/risk_max: Filter by risk score range
    - hours_ago: Only show logs from last N hours
    - limit: Maximum number of results
    """
    cutoff_time = datetime.utcnow() - timedelta(hours=hours_ago)
    
    query = db.query(QueryLog).filter(QueryLog.submitted_at >= cutoff_time)
    
    if user_id:
        query = query.filter(QueryLog.user_id == user_id)
    
    if action_taken:
        query = query.filter(QueryLog.action_taken == action_taken)
    
    query = query.filter(
        QueryLog.risk_score >= risk_min,
        QueryLog.risk_score <= risk_max
    )
    
    logs = query.order_by(QueryLog.submitted_at.desc()).limit(limit).all()
    return logs

@app.get("/api/logs/{log_id}", response_model=QueryLogResponse)
def get_log(log_id: int, db: Session = Depends(get_db)):
    """Get specific query log"""
    log = db.query(QueryLog).filter(QueryLog.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    return log

# ============================================================================
# ALERTS ENDPOINTS
# ============================================================================

@app.get("/api/alerts", response_model=List[AlertResponse])
def get_alerts(
    user_id: Optional[int] = Query(None),
    severity: Optional[str] = Query(None),
    is_resolved: Optional[bool] = Query(None),
    hours_ago: Optional[int] = Query(24),
    limit: int = Query(100),
    db: Session = Depends(get_db)
):
    """
    Retrieve security alerts with optional filtering
    
    Parameters:
    - user_id: Filter by user
    - severity: Filter by severity (LOW, MEDIUM, HIGH, CRITICAL)
    - is_resolved: Filter by resolution status
    - hours_ago: Only show alerts from last N hours
    - limit: Maximum number of results
    """
    cutoff_time = datetime.utcnow() - timedelta(hours=hours_ago)
    
    query = db.query(Alert).filter(Alert.created_at >= cutoff_time)
    
    if user_id:
        query = query.filter(Alert.user_id == user_id)
    
    if severity:
        query = query.filter(Alert.severity == severity)
    
    if is_resolved is not None:
        query = query.filter(Alert.is_resolved == is_resolved)
    
    alerts = query.order_by(Alert.created_at.desc()).limit(limit).all()
    return alerts

@app.post("/api/alerts/{alert_id}/resolve")
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    """Resolve an alert"""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    alert.is_resolved = True
    alert.resolved_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Alert resolved", "alert_id": alert_id}

# ============================================================================
# BEHAVIOR PROFILE ENDPOINTS
# ============================================================================

@app.get("/api/behavior/{user_id}", response_model=BehaviorProfileResponse)
def get_behavior_profile(user_id: int, db: Session = Depends(get_db)):
    """Get user's behavior profile"""
    profile = db.query(UserBehaviorProfile).filter(
        UserBehaviorProfile.user_id == user_id
    ).first()
    
    if not profile:
        raise HTTPException(status_code=404, detail="Behavior profile not found")
    
    # Parse JSON fields
    profile.common_query_types = json.loads(profile.common_query_types or "[]")
    profile.common_tables = json.loads(profile.common_tables or "[]")
    
    return profile

# ============================================================================
# SECURITY MANAGEMENT ENDPOINTS
# ============================================================================

@app.post("/api/blacklist")
def add_to_blacklist(request: BlacklistEntryRequest, db: Session = Depends(get_db)):
    """Add a user to the blacklist"""
    success = defense_agent.blacklist_user(db, request.username, request.reason)
    
    if not success:
        raise HTTPException(status_code=400, detail="User already on blacklist")
    
    logger.warning(f"User {request.username} added to blacklist. Reason: {request.reason}")
    return {"message": f"User {request.username} added to blacklist"}

@app.get("/api/blacklist")
def list_blacklist(db: Session = Depends(get_db)):
    """List all blacklisted users"""
    entries = db.query(BlacklistEntry).filter(BlacklistEntry.is_active == True).all()
    return [{"username": e.value, "reason": e.reason, "created_at": e.created_at} for e in entries]

@app.post("/api/whitelist")
def add_to_whitelist(request: WhitelistEntryRequest, db: Session = Depends(get_db)):
    """Add a user to the whitelist"""
    existing = db.query(WhitelistEntry).filter(
        WhitelistEntry.value == request.username
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="User already on whitelist")
    
    entry = WhitelistEntry(
        entry_type="USER",
        value=request.username,
        description=request.description,
        is_active=True
    )
    db.add(entry)
    db.commit()
    
    logger.info(f"User {request.username} added to whitelist")
    return {"message": f"User {request.username} added to whitelist"}

@app.get("/api/whitelist")
def list_whitelist(db: Session = Depends(get_db)):
    """List all whitelisted users"""
    entries = db.query(WhitelistEntry).filter(WhitelistEntry.is_active == True).all()
    return [{"username": e.value, "description": e.description, "created_at": e.created_at} for e in entries]

# ============================================================================
# DASHBOARD & STATISTICS
# ============================================================================

@app.get("/api/dashboard/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(hours_ago: int = Query(24), db: Session = Depends(get_db)):
    """Get dashboard statistics"""
    cutoff_time = datetime.utcnow() - timedelta(hours=hours_ago)
    
    # Overall stats
    total_users = db.query(User).count()
    total_queries = db.query(QueryLog).count()
    total_alerts = db.query(Alert).count()
    
    # Time-based stats
    blocked_queries = db.query(QueryLog).filter(
        QueryLog.action_taken == "BLOCKED",
        QueryLog.submitted_at >= cutoff_time
    ).count()
    
    warned_queries = db.query(QueryLog).filter(
        QueryLog.action_taken == "WARNED",
        QueryLog.submitted_at >= cutoff_time
    ).count()
    
    allowed_queries = db.query(QueryLog).filter(
        QueryLog.action_taken == "ALLOWED",
        QueryLog.submitted_at >= cutoff_time
    ).count()
    
    # High risk users
    high_risk_users = []
    users = db.query(User).all()
    for user in users:
        high_risk_count = db.query(QueryLog).filter(
            QueryLog.user_id == user.id,
            QueryLog.risk_score > 70,
            QueryLog.submitted_at >= cutoff_time
        ).count()
        if high_risk_count > 0:
            high_risk_users.append({
                "user_id": user.id,
                "username": user.username,
                "high_risk_queries": high_risk_count
            })
    
    # Recent alerts
    recent_alerts = db.query(Alert).filter(
        Alert.created_at >= cutoff_time
    ).order_by(Alert.created_at.desc()).limit(10).all()
    
    return DashboardStatsResponse(
        total_users=total_users,
        total_queries=total_queries,
        total_alerts=total_alerts,
        blocked_queries_24h=blocked_queries,
        warned_queries_24h=warned_queries,
        allowed_queries_24h=allowed_queries,
        high_risk_users=high_risk_users,
        recent_alerts=[AlertResponse.model_validate(alert, from_attributes=True) for alert in recent_alerts],
        query_distribution={
            "BLOCKED": blocked_queries,
            "WARNED": warned_queries,
            "ALLOWED": allowed_queries
        }
    )

# ============================================================================
# DASHBOARD HTML
# ============================================================================

@app.get("/", response_class=HTMLResponse)
async def get_dashboard():
    """Return the dashboard HTML"""
    dashboard_path = Path(__file__).with_name("dashboard.html")
    return dashboard_path.read_text(encoding="utf-8")

@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.utcnow()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host=settings.API_HOST,
        port=settings.API_PORT,
        log_level=settings.LOG_LEVEL.lower()
    )
