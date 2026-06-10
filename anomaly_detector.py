from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from collections import defaultdict
from sqlalchemy.orm import Session
from models import QueryLog, UserBehaviorProfile
import statistics
import json

class AnomalyDetector:
    """Detects anomalous query patterns per user"""
    
    def __init__(self, window_minutes: int = 5):
        """
        Initialize anomaly detector
        - window_minutes: Time window for analyzing behavior (default 5 minutes)
        """
        self.window_minutes = window_minutes
        # In-memory cache of recent queries per user
        self.recent_queries: Dict[int, List[datetime]] = defaultdict(list)
        self.recent_query_types: Dict[int, List[str]] = defaultdict(list)
        self.recent_tables: Dict[int, List[str]] = defaultdict(list)
    
    def detect_anomaly(
        self,
        db: Session,
        user_id: int,
        query_type: str,
        tables_accessed: List[str],
        current_time: datetime = None
    ) -> Tuple[float, str]:
        """
        Detect if query is anomalous for this user
        Returns (anomaly_score 0-100, reason)
        """
        if current_time is None:
            current_time = datetime.utcnow()
        
        anomaly_score = 0.0
        reasons = []
        
        # Get user's behavior profile
        profile = db.query(UserBehaviorProfile).filter(
            UserBehaviorProfile.user_id == user_id
        ).first()
        
        if not profile:
            # New user - no baseline yet
            return 0.0, "New user - no baseline behavior"
        
        # Get recent queries
        cutoff_time = current_time - timedelta(minutes=self.window_minutes)
        recent_logs = db.query(QueryLog).filter(
            QueryLog.user_id == user_id,
            QueryLog.submitted_at >= cutoff_time
        ).all()
        
        if len(recent_logs) < 2:
            # Not enough data for anomaly detection
            return 0.0, "Insufficient historical data"
        
        # 1. Check query rate
        queries_in_window = len(recent_logs)
        expected_rate = profile.avg_queries_per_minute * self.window_minutes
        
        if expected_rate > 0:
            deviation = (queries_in_window - expected_rate) / expected_rate
            if deviation > 3:  # More than 3x normal
                spike_score = min(30.0, deviation * 10)
                anomaly_score += spike_score
                reasons.append(f"Query spike: {queries_in_window} queries (normal ~{expected_rate:.1f})")
        
        # 2. Check query type deviation
        profile_types = set(json.loads(profile.common_query_types or "[]"))
        if profile_types and query_type not in profile_types:
            anomaly_score += 15
            reasons.append(f"Unusual query type: {query_type} (common: {profile_types})")
        
        # 3. Check table access pattern
        profile_tables = set(json.loads(profile.common_tables or "[]"))
        accessed_tables = set(tables_accessed)
        
        if profile_tables:
            unknown_tables = accessed_tables - profile_tables
            if unknown_tables:
                table_deviation = len(unknown_tables) / max(len(accessed_tables), 1)
                if table_deviation > 0.5:  # More than 50% unknown tables
                    anomaly_score += 20
                    reasons.append(f"Access to unknown tables: {unknown_tables}")
        
        # 4. Check for rare query patterns
        rare_pattern_count = 0
        query_type_history = [log.query_type for log in recent_logs[-10:]]  # Last 10 queries
        for t in query_type_history:
            if t not in ['SELECT', 'INSERT', 'UPDATE']:  # Most common types
                rare_pattern_count += 1
        
        if rare_pattern_count > 0:
            anomaly_score += min(15, rare_pattern_count * 5)
            reasons.append(f"Rare query patterns detected: {rare_pattern_count} in last window")
        
        # Check if user behavioral profile needs update
        if profile.total_queries > 0:
            suspicious_ratio = profile.suspicious_queries / profile.total_queries
            if suspicious_ratio > 0.3:  # More than 30% suspicious
                anomaly_score += 10
                reasons.append(f"High historical suspicion rate: {suspicious_ratio:.1%}")
        
        # Cap at 100
        anomaly_score = min(anomaly_score, 100.0)
        
        reason_text = " | ".join(reasons) if reasons else "Normal behavior"
        return anomaly_score, reason_text
    
    def update_user_profile(
        self,
        db: Session,
        user_id: int,
        query_type: str,
        tables_accessed: List[str],
        is_suspicious: bool = False
    ):
        """Update user's behavior profile based on new query"""
        profile = db.query(UserBehaviorProfile).filter(
            UserBehaviorProfile.user_id == user_id
        ).first()
        
        if not profile:
            # Create new profile
            profile = UserBehaviorProfile(user_id=user_id)
            db.add(profile)
            db.commit()
            db.refresh(profile)
        
        # Update query count
        profile.total_queries += 1
        if is_suspicious:
            profile.suspicious_queries += 1
        
        # Update average queries per minute (simple exponential moving average)
        if profile.avg_queries_per_minute == 0:
            profile.avg_queries_per_minute = 1.0
        else:
            profile.avg_queries_per_minute = (profile.avg_queries_per_minute * 0.7 + 1.0 * 0.3)
        
        # Update max queries seen
        profile.max_queries_seen = max(profile.max_queries_seen, 1)
        
        # Update common query types
        try:
            common_types = json.loads(profile.common_query_types or "[]")
        except:
            common_types = []
        
        if query_type not in common_types:
            common_types.append(query_type)
            if len(common_types) > 10:  # Keep top 10
                common_types = common_types[-10:]
        profile.common_query_types = json.dumps(common_types)
        
        # Update common tables
        try:
            common_tables = json.loads(profile.common_tables or "[]")
        except:
            common_tables = []
        
        for table in tables_accessed:
            if table not in common_tables:
                common_tables.append(table)
                if len(common_tables) > 20:
                    common_tables = common_tables[-20:]
        profile.common_tables = json.dumps(common_tables)
        
        # Update timestamp
        profile.last_updated = datetime.utcnow()
        
        db.commit()
    
    def cleanup_old_entries(self, db: Session):
        """Clean up old anomaly detection data"""
        # This can be extended to clean up old behavior profiles
        pass
