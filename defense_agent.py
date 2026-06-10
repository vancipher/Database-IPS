from datetime import datetime
from typing import Dict, Tuple, Optional
from sqlalchemy.orm import Session
from models import QueryLog, Alert, User, BlacklistEntry, WhitelistEntry, RateLimitEntry
from query_analyzer import QueryAnalyzer, QueryFeatures
from risk_scorer import RiskScoringEngine, RiskAssessment
from anomaly_detector import AnomalyDetector
from config import settings
from enum import Enum
import json
import logging

logger = logging.getLogger(__name__)

class DecisionAction(str, Enum):
    """Actions the defense agent can take"""
    ALLOW = "ALLOWED"
    BLOCK = "BLOCKED"
    WARN = "WARNED"
    TERMINATE_SESSION = "SESSION_TERMINATED"

class SecurityDecision:
    """Result of security decision"""
    action: DecisionAction
    risk_score: float
    reasons: list
    should_log: bool
    should_alert: bool
    alert_severity: str  # LOW, MEDIUM, HIGH, CRITICAL

class DefenseAgent:
    """Main security agent that orchestrates query protection"""
    
    def __init__(self):
        self.query_analyzer = QueryAnalyzer()
        self.risk_scorer = RiskScoringEngine()
        self.anomaly_detector = AnomalyDetector(
            window_minutes=settings.ANOMALY_DETECTION_WINDOW_MINUTES
        )
    
    def execute_query_protection(
        self,
        db: Session,
        user_id: int,
        query_text: str,
    ) -> Tuple[DecisionAction, float, Dict, str]:
        """
        Complete query protection workflow
        Returns: (action, risk_score, details_dict, reason)
        """
        details = {}
        current_time = datetime.utcnow()
        
        # 1. Get user info
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            logger.warning(f"Query from unknown user {user_id}")
            return DecisionAction.BLOCK, 100.0, details, "Unknown user"
        
        details['user_id'] = user_id
        details['user_is_admin'] = user.is_admin
        
        # 2. Check blacklist
        is_blacklisted = db.query(BlacklistEntry).filter(
            BlacklistEntry.is_active == True,
            BlacklistEntry.value == user.username
        ).first()
        
        if is_blacklisted:
            logger.warning(f"Blocked query from blacklisted user {user.username}")
            action = DecisionAction.BLOCK
            details['blocked_reason'] = 'User blacklisted'
            return action, 100.0, details, "User on blacklist"
        
        # 3. Check whitelist (auto-allow)
        is_whitelisted = db.query(WhitelistEntry).filter(
            WhitelistEntry.is_active == True,
            WhitelistEntry.value == user.username
        ).first()
        
        if is_whitelisted:
            logger.info(f"Auto-allowing query from whitelisted user {user.username}")
            action = DecisionAction.ALLOW
            details['whitelisted'] = True
            return action, 0.0, details, "User whitelisted"
        
        # 4. Analyze query
        features: QueryFeatures = self.query_analyzer.analyze(query_text)
        details['features'] = features.to_dict()
        
        # 5. Check rate limiting
        if settings.ENABLE_RATE_LIMITING:
            is_rate_limited, rate_limit_reason = self._check_rate_limit(db, user_id, current_time)
            if is_rate_limited:
                logger.warning(f"Rate limit exceeded for user {user_id}: {rate_limit_reason}")
                action = DecisionAction.BLOCK
                details['rate_limited'] = True
                return action, 85.0, details, rate_limit_reason
        
        # 6. Detect anomalies
        anomaly_score = 0.0
        anomaly_reason = ""
        if settings.ENABLE_ANOMALY_DETECTION:
            anomaly_score, anomaly_reason = self.anomaly_detector.detect_anomaly(
                db, user_id, features.query_type, features.tables_accessed, current_time
            )
            details['anomaly_score'] = anomaly_score
            details['anomaly_reason'] = anomaly_reason
        
        # 7. Calculate risk score
        risk_assessment: RiskAssessment = self.risk_scorer.calculate_risk(
            features, anomaly_score, user.is_admin
        )
        details['risk_assessment'] = {
            'total_score': risk_assessment.total_score,
            'rule_score': risk_assessment.rule_score,
            'anomaly_score': risk_assessment.anomaly_score,
            'data_sensitivity_score': risk_assessment.data_sensitivity_score,
            'risk_level': risk_assessment.risk_level,
            'breakdown': risk_assessment.breakdown,
        }
        
        # 8. Make decision
        risk_score = risk_assessment.total_score
        
        if risk_score >= settings.BLOCK_SCORE_THRESHOLD:
            action = DecisionAction.BLOCK
            alert_severity = "CRITICAL"
            should_alert = True
        elif risk_score >= settings.WARN_SCORE_THRESHOLD:
            action = DecisionAction.WARN
            alert_severity = "HIGH"
            should_alert = True
        else:
            action = DecisionAction.ALLOW
            alert_severity = "LOW"
            should_alert = False
        
        # 9. Log query
        query_log = QueryLog(
            user_id=user_id,
            query_text=query_text,
            query_type=features.query_type,
            risk_score=risk_score,
            action_taken=action.value,
            reason=self._format_reason(risk_assessment.reasons, anomaly_reason),
            tables_accessed=json.dumps(features.tables_accessed),
            has_union=features.has_union,
            has_subquery=features.has_subquery,
            has_dangerous_keywords=bool(features.keywords & self.query_analyzer.DANGEROUS_KEYWORDS),
            is_anomalous=anomaly_score > 30,
            submitted_at=current_time,
            processed_at=current_time,
            execution_status="PENDING" if action == DecisionAction.ALLOW else action.value,
        )
        db.add(query_log)
        db.commit()
        db.refresh(query_log)
        
        details['query_log_id'] = query_log.id
        
        # 10. Create alert if needed
        if should_alert:
            alert = Alert(
                user_id=user_id,
                query_log_id=query_log.id,
                alert_type=risk_assessment.risk_level,
                severity=alert_severity,
                message=self._format_reason(risk_assessment.reasons, anomaly_reason),
                created_at=current_time,
            )
            db.add(alert)
            db.commit()
            details['alert_id'] = alert.id
        
        # 11. Update user behavior profile
        self.anomaly_detector.update_user_profile(
            db, user_id, features.query_type, features.tables_accessed,
            is_suspicious=(risk_score > settings.WARN_SCORE_THRESHOLD)
        )
        
        reason = self._format_reason(risk_assessment.reasons, anomaly_reason)
        
        return action, risk_score, details, reason
    
    def _check_rate_limit(
        self,
        db: Session,
        user_id: int,
        current_time: datetime
    ) -> Tuple[bool, str]:
        """Check if user has exceeded rate limit"""
        from datetime import timedelta
        
        window_start = current_time - timedelta(minutes=1)
        
        # Count queries in last minute
        recent_query_count = db.query(QueryLog).filter(
            QueryLog.user_id == user_id,
            QueryLog.submitted_at >= window_start
        ).count()
        
        if recent_query_count >= settings.RATE_LIMIT_QUERIES_PER_MINUTE:
            return True, f"Rate limit exceeded: {recent_query_count} queries in last minute"
        
        return False, ""
    
    def _format_reason(self, risk_reasons: list, anomaly_reason: str = "") -> str:
        """Format reasons for decision"""
        reasons = risk_reasons.copy()
        if anomaly_reason and anomaly_reason != "Normal behavior":
            reasons.append(f"Anomaly: {anomaly_reason}")
        return " | ".join(reasons[:3]) if reasons else "No specific reason"  # Limit to 3 reasons
    
    def block_user_session(self, db: Session, user_id: int) -> bool:
        """Block a user session (optional - can extend with session management)"""
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            # Mark user as inactive
            user.is_active = False
            db.commit()
            logger.warning(f"User {user_id} session blocked")
            return True
        return False
    
    def whitelist_query_hash(self, db: Session, query_hash: str, description: str = "") -> bool:
        """Add a query hash to whitelist"""
        existing = db.query(WhitelistEntry).filter(
            WhitelistEntry.value == query_hash
        ).first()
        
        if not existing:
            entry = WhitelistEntry(
                entry_type="QUERY_HASH",
                value=query_hash,
                description=description,
                is_active=True
            )
            db.add(entry)
            db.commit()
            return True
        return False
    
    def blacklist_user(self, db: Session, username: str, reason: str) -> bool:
        """Add a user to blacklist"""
        existing = db.query(BlacklistEntry).filter(
            BlacklistEntry.value == username
        ).first()
        
        if not existing:
            entry = BlacklistEntry(
                entry_type="USER",
                value=username,
                reason=reason,
                is_active=True
            )
            db.add(entry)
            db.commit()
            return True
        return False
