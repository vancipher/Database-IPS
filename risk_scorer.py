from typing import Dict, Tuple
from query_analyzer import QueryFeatures
from dataclasses import dataclass

@dataclass
class RiskAssessment:
    """Result of risk assessment"""
    total_score: float
    rule_score: float
    anomaly_score: float
    data_sensitivity_score: float
    breakdown: Dict[str, float]
    risk_level: str  # LOW, MEDIUM, HIGH, CRITICAL
    reasons: list

class RiskScoringEngine:
    """Calculates risk score for SQL queries"""
    
    def __init__(self):
        # Score ranges
        self.CRITICAL_KEYWORDS_SCORE = 25
        self.DANGEROUS_OPERATION_SCORE = 20
        self.SQL_INJECTION_SCORE = 40
        self.UNION_OPERATION_SCORE = 15
        self.MULTIPLE_TABLES_SCORE = 5
        self.SENSITIVE_TABLE_SCORE = 30
        self.SENSITIVE_TABLE_BASE_SCORE = 8
        self.BATCH_QUERY_SCORE = 15
        self.ANOMALY_SCORE_WEIGHT = 20
        self.DESTRUCTIVE_QUERY_TYPES = {'DROP', 'TRUNCATE', 'ALTER', 'SHUTDOWN'}
        self.BOOLEAN_TAUTOLOGY_SCORE = 30
    
    def calculate_risk(
        self,
        features: QueryFeatures,
        anomaly_score: float = 0.0,
        user_is_admin: bool = False
    ) -> RiskAssessment:
        """
        Calculate risk score based on query features and anomaly detection
        Returns score 0-100 where:
        - 0-30: Safe
        - 30-70: Warning/Log
        - 70+: Block
        """
        breakdown = {}
        score = 0.0
        reasons = []
        
        # Admin users get only slight score reduction; risky patterns still escalate.
        admin_multiplier = 0.9 if user_is_admin else 1.0
        
        # Rule-based scoring
        
        # 1. SQL Injection patterns
        if features.detected_patterns:
            injection_score = self.SQL_INJECTION_SCORE * len(features.detected_patterns)
            score += injection_score * admin_multiplier
            breakdown['sql_injection'] = injection_score * admin_multiplier
            reasons.extend([f"SQL Injection risk: {p}" for p in features.detected_patterns])

        # 1b. Destructive DDL/query types are near-immediate critical risk.
        if features.query_type in self.DESTRUCTIVE_QUERY_TYPES:
            score += 85
            breakdown['destructive_operation'] = 85
            reasons.append(f"Destructive operation detected: {features.query_type}")
        
        # 2. Dangerous keywords without proper context
        dangerous_keywords = features.keywords & self.DANGEROUS_KEYWORDS
        if dangerous_keywords:
            dangerous_score = self.DANGEROUS_OPERATION_SCORE * len(dangerous_keywords)
            score += dangerous_score * admin_multiplier
            breakdown['dangerous_keywords'] = dangerous_score * admin_multiplier
            reasons.extend([f"Dangerous keyword: {k}" for k in dangerous_keywords])
        
        # 3. UNION-based attacks
        if features.has_union:
            score += self.UNION_OPERATION_SCORE * admin_multiplier
            breakdown['union_operation'] = self.UNION_OPERATION_SCORE * admin_multiplier
            reasons.append("UNION operation detected - potential union-based injection")

        # 3b. Boolean tautology payloads (OR 1=1 / OR 'x'='x') are high-confidence SQLi.
        has_boolean_tautology_signal = any('OR|AND' in pattern for pattern in features.detected_patterns)
        if has_boolean_tautology_signal:
            score += self.BOOLEAN_TAUTOLOGY_SCORE * admin_multiplier
            breakdown['boolean_tautology'] = self.BOOLEAN_TAUTOLOGY_SCORE * admin_multiplier
            reasons.append("Boolean tautology injection pattern detected")
        
        # 4. Sensitive table access
        if features.sensitive_tables_accessed:
            suspicious_context = bool(
                features.detected_patterns
                or features.has_union
                or features.is_batch
                or features.has_comment
                or features.has_char_encoding
                or features.has_xp_command
                or features.query_type in self.DESTRUCTIVE_QUERY_TYPES
            )
            table_score = self.SENSITIVE_TABLE_SCORE if suspicious_context else self.SENSITIVE_TABLE_BASE_SCORE
            sensitivity_score = table_score * len(features.sensitive_tables_accessed)
            score += sensitivity_score * admin_multiplier
            breakdown['sensitive_tables'] = sensitivity_score * admin_multiplier
            reasons.extend([f"Accessing sensitive table: {t}" for t in features.sensitive_tables_accessed])
        
        # 5. Batch queries
        if features.is_batch:
            # Stacked statements are a strong injection indicator.
            stacked_score = max(self.BATCH_QUERY_SCORE * admin_multiplier, 35)
            score += stacked_score
            breakdown['batch_query'] = stacked_score
            reasons.append("Batch/stacked query detected")
        
        # 6. Multiple tables (higher complexity = slightly more risk)
        if len(features.tables_accessed) > 3:
            multi_table_score = self.MULTIPLE_TABLES_SCORE * (len(features.tables_accessed) - 3)
            score += multi_table_score * admin_multiplier
            breakdown['multiple_tables'] = multi_table_score * admin_multiplier
            reasons.append(f"Accessing {len(features.tables_accessed)} tables")
        
        # 7. Subqueries (minor risk)
        if features.has_subquery:
            score += 5 * admin_multiplier
            breakdown['subquery'] = 5 * admin_multiplier
            reasons.append("Query contains subqueries")
        
        # 8. Comments in query (often used to bypass filters)
        if features.has_comment:
            score += 10 * admin_multiplier
            breakdown['comments'] = 10 * admin_multiplier
            reasons.append("Query contains SQL comments")
        
        # 9. Character encoding (obfuscation attempt)
        if features.has_char_encoding:
            score += 15 * admin_multiplier
            breakdown['char_encoding'] = 15 * admin_multiplier
            reasons.append("Query uses character encoding/obfuscation")
        
        # 10. Extended procedures (SQL Server specific)
        if features.has_xp_command:
            score += 35 * admin_multiplier
            breakdown['xp_command'] = 35 * admin_multiplier
            reasons.append("Extended stored procedures detected - potential system compromise")
        
        # 11. Anomaly score
        if anomaly_score > 0:
            anomaly_risk = anomaly_score * self.ANOMALY_SCORE_WEIGHT / 100.0
            score += anomaly_risk
            breakdown['anomaly'] = anomaly_risk
            reasons.append(f"Anomalous behavior detected (score: {anomaly_score:.2f})")
        
        # Cap score at 100
        total_score = min(score, 100.0)
        
        # Determine risk level
        if total_score >= 70:
            risk_level = "CRITICAL"
        elif total_score >= 30:
            risk_level = "HIGH"
        else:
            risk_level = "LOW"
        
        return RiskAssessment(
            total_score=total_score,
            rule_score=score - anomaly_risk if anomaly_score > 0 else score,
            anomaly_score=anomaly_risk if anomaly_score > 0 else 0.0,
            data_sensitivity_score=breakdown.get('sensitive_tables', 0.0),
            breakdown=breakdown,
            risk_level=risk_level,
            reasons=reasons if reasons else ["Query appears safe"]
        )
    
    @property
    def DANGEROUS_KEYWORDS(self) -> set:
        """Return set of dangerous keywords"""
        return {'DROP', 'DELETE', 'TRUNCATE', 'EXEC', 'EXECUTE'}
