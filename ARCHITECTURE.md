# Architecture & Design Documentation

## System Overview

The Autonomous Database Defense Agent is a comprehensive database security middleware that implements a multi-layered defense system for SQL queries. It operates as a transparent proxy layer between client applications and databases.

```
┌─────────────────┐
│   Application   │
└────────┬────────┘
         │
         ↓ SQL Query
┌─────────────────────────────────────────────┐
│  Autonomous Database Defense Agent          │
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │ 1. User Authentication & Filtering    │ │
│  │    - Blacklist check                  │ │
│  │    - Whitelist check                  │ │
│  └───────────────────────────────────────┘ │
│                    ↓                        │
│  ┌───────────────────────────────────────┐ │
│  │ 2. Query Analysis                     │ │
│  │    - Feature extraction               │ │
│  │    - Pattern detection                │ │
│  │    - Keywords & tables identification │ │
│  └───────────────────────────────────────┘ │
│                    ↓                        │
│  ┌───────────────────────────────────────┐ │
│  │ 3. Risk Assessment                    │ │
│  │    - Rule-based scoring               │ │
│  │    - Anomaly detection                │ │
│  │    - Sensitivity analysis             │ │
│  └───────────────────────────────────────┘ │
│                    ↓                        │
│  ┌───────────────────────────────────────┐ │
│  │ 4. Decision Engine                    │ │
│  │    - Risk score evaluation            │ │
│  │    - Action determination             │ │
│  │    - Alert generation                 │ │
│  └───────────────────────────────────────┘ │
│                    ↓                        │
│  ┌───────────────────────────────────────┐ │
│  │ 5. Logging & Monitoring               │ │
│  │    - Query logging                    │ │
│  │    - Alert creation                   │ │
│  │    - Behavior profile update          │ │
│  └───────────────────────────────────────┘ │
│                    ↓                        │
└─────────────────────────────────────────────┘
         │
         ↓ Allow/Block Decision
┌─────────────────┐
│   Database      │
└─────────────────┘
```

## Component Architecture

### 1. Query Analyzer (`query_analyzer.py`)

**Purpose**: Extract features and characteristics from SQL queries

**Key Features**:
- SQL keyword extraction (SELECT, DROP, UNION, etc.)
- Table identification from FROM, JOIN, INTO, UPDATE clauses
- Pattern detection (UNION, subqueries, comments, batch queries)
- SQL injection pattern matching (40+ patterns)
- Query hashing for deduplication

**Detection Capabilities**:
- SQL injection patterns (OR 1=1, UNION SELECT, etc.)
- Dangerous keywords without proper context
- Batch/stacked queries
- Character encoding abuse (CHAR, CONVERT, hex)
- Extended procedures (xp_cmdshell, sp_)
- Comment sequences

**Output**: `QueryFeatures` object containing:
```python
{
    'query_type': 'SELECT',
    'tables_accessed': ['users', 'orders'],
    'keywords': {'SELECT', 'FROM', 'WHERE', 'JOIN'},
    'query_length': 250,
    'has_union': False,
    'has_subquery': True,
    'has_comment': False,
    'detected_patterns': [],
    'is_batch': False,
    'sensitive_tables_accessed': [],
    'query_hash': 'abcd1234'
}
```

### 2. Risk Scoring Engine (`risk_scorer.py`)

**Purpose**: Calculate comprehensive risk scores for queries

**Scoring System**:
```
Rule-Based Scoring:
- SQL Injection patterns: +40 per pattern (detected via regex)
- Dangerous keywords (DROP, DELETE without WHERE): +20 per keyword
- UNION operations: +15 (potential data exfiltration)
- Sensitive table access: +30 per table (passwords, credit_cards, etc.)
- Batch/stacked queries: +15 (multiple statements)
- Extended procedures (xp_): +35 (system compromise risk)
- Character encoding: +15 (obfuscation attempt)
- Comments in query: +10 (bypass filters)
- Subqueries: +5 (complexity)
- Multiple tables (3+): +5 per additional table
- Anomaly score: Weighted contribution (20%)

Admin Multiplier: 0.5x (trusted users get lower scores)
```

**Risk Levels**:
- **0-30**: LOW (Green) - Safe to execute
- **30-70**: MEDIUM/HIGH (Yellow) - Log and warn
- **70+**: CRITICAL (Red) - Block query

**Output**: `RiskAssessment` object
```python
{
    'total_score': 75.5,
    'rule_score': 65.0,
    'anomaly_score': 10.5,
    'data_sensitivity_score': 30.0,
    'risk_level': 'CRITICAL',
    'reasons': ['SQL Injection risk detected', 'Sensitive table access'],
    'breakdown': {
        'sql_injection': 40.0,
        'sensitive_tables': 30.0,
        'anomaly': 10.5
    }
}
```

### 3. Anomaly Detector (`anomaly_detector.py`)

**Purpose**: Identify unusual query patterns per user

**Tracked Metrics**:
- Query rate (queries per minute)
- Query types used (SELECT vs INSERT vs DELETE)
- Tables accessed
- Rare query patterns
- Historical suspicion ratio

**Detection Methods**:

1. **Query Rate Spike Detection**
   ```
   if queries_in_window > expected_rate * 3:
       anomaly_score += 30
   ```

2. **Unusual Query Type**
   ```
   if query_type not in user_history:
       anomaly_score += 15
   ```

3. **Unknown Table Access**
   ```
   if table not in common_tables and > 50% unknown:
       anomaly_score += 20
   ```

4. **Historical Suspicion**
   ```
   if suspicious_ratio > 30%:
       anomaly_score += 10
   ```

**Behavior Profile**:
```python
{
    'avg_queries_per_minute': 2.5,
    'common_query_types': ['SELECT', 'INSERT'],
    'common_tables': ['users', 'orders', 'products'],
    'total_queries': 150,
    'suspicious_queries': 5,
    'last_updated': datetime
}
```

### 4. Defense Agent (`defense_agent.py`)

**Purpose**: Orchestrate entire security workflow

**Main Workflow**:
```
1. User Validation
   ├─ Check if user exists
   ├─ Check if blacklisted
   └─ Check if whitelisted (auto-allow)

2. Query Analysis
   └─ Extract features using QueryAnalyzer

3. Rate Limit Check
   └─ Verify queries/minute threshold not exceeded

4. Anomaly Detection
   └─ Detect unusual patterns

5. Risk Scoring
   ├─ Calculate rule-based score
   ├─ Add anomaly contribution
   └─ Determine action (ALLOW/WARN/BLOCK)

6. Logging & Alerts
   ├─ Create QueryLog entry
   ├─ Create Alert if rischy
   └─ Update user behavior profile

7. Return Decision
   └─ ALLOW | WARN | BLOCK
```

**Decision Logic**:
```python
if score < 30:
    action = ALLOW
    should_alert = False
elif score < 70:
    action = WARN
    should_alert = True
    alert_severity = HIGH
else:
    action = BLOCK
    should_alert = True
    alert_severity = CRITICAL
```

### 5. FastAPI Application (`main.py`)

**Purpose**: Expose REST API for query submission and monitoring

**Endpoint Categories**:

1. **Query Protection**: Submit queries for analysis
2. **User Management**: Create/manage users
3. **Query Logs**: Retrieve historical queries
4. **Alerts**: View security alerts
5. **Security**: Manage blacklist/whitelist
6. **Monitoring**: Dashboard stats
7. **Health**: System status

### 6. Database Models (`models.py`)

**Schema Design**:

```
users
├── id (PK)
├── username, email
├── is_admin, is_active
└── timestamps

query_logs
├── id (PK)
├── user_id (FK)
├── query_text, query_type
├── risk_score, action_taken
├── tables_accessed (JSON)
├── feature_flags (union, subquery, etc.)
├── submitted_at, processed_at
└── execution_status, rows_affected

alerts
├── id (PK)
├── user_id (FK)
├── query_log_id (FK)
├── alert_type, severity
├── message
└── is_resolved

user_behavior_profiles
├── user_id (FK, unique)
├── avg_queries_per_minute
├── common_tables (JSON)
├── common_query_types (JSON)
├── total_queries, suspicious_queries
└── last_updated

blacklist_entries / whitelist_entries
├── id (PK)
├── entry_type (USER, PATTERN, etc.)
├── value
├── reason/description
├── is_active
└── created_at
```

## Data Flow

### 1. Query Submission Flow

```
POST /api/query
  ↓
┌─────────────────────────────────────────┐
│ execute_query_protection()              │
│                                         │
│ 1. Get user info                        │
│ 2. Check blacklist                      │
│ 3. Check whitelist → ALLOW              │
│ 4. Analyze query                        │
│ 5. Check rate limit                     │
│ 6. Detect anomalies                     │
│ 7. Calculate risk score                 │
│ 8. Make decision                        │
│ 9. Create logs & alerts                 │
│ 10. Update behavior profile             │
└─────────────────────────────────────────┘
  ↓
Return Response (Action + Score + Details)
```

### 2. Risk Score Calculation

```
Initial Score = 0

For each detected pattern:
    score += pattern_weight

Apply multipliers:
    if user_is_admin:
        score *= 0.5
    if anomaly_detected:
        score += anomaly_score

Cap at 100:
    score = min(score, 100)

Determine level:
    if score >= 70: CRITICAL
    elif score >= 30: HIGH
    else: LOW
```

### 3. Alert Generation

```
if score >= WARN_THRESHOLD:
    Create alert with:
    ├─ severity = HIGH/CRITICAL based on score
    ├─ message = formatted risk reasons
    ├─ alert_type = risk level
    ├─ is_resolved = False
    └─ timestamp = current time
```

## Security Features in Detail

### 1. SQL Injection Detection

40+ regex patterns detect:
- Comment-based: `--`, `/**/`
- Boolean-based: `OR '1'='1'`, `AND 1=1`
- UNION-based: `UNION SELECT`
- Time-based: `SLEEP()`, `BENCHMARK()`
- Stacked queries: `;DROP TABLE`
- Encoding abuse: `CHAR()`, `0x_hex`

### 2. Rate Limiting

```
Per-minute query tracking:
- Count queries in last minute
- If count >= RATE_LIMIT_QUERIES_PER_MINUTE:
    → BLOCK query
    → Create alert
    → Log rate limit violation
```

### 3. Behavior Profiling

Maintains per-user statistics:
- Average queries per minute
- Most common query types
- Most common tables
- Suspicious query ratio

Detects deviations from baseline.

### 4. Sensitive Data Protection

Tracks access to sensitive tables:
- users, admin, password, credentials
- tokens, sessions, payment, credit_card
- private, secret, api_key, ...

Assigns extra risk to queries accessing these.

## Database Indexes

Optimized for common queries:

```
query_logs:
- idx_query_user_id
- idx_query_submitted_at
- idx_query_risk_score
- idx_query_action_taken

alerts:
- idx_alert_user_id
- idx_alert_created_at
- idx_alert_severity

users:
- idx_user_username
- idx_user_email
```

## Configuration Points

### Risk Thresholds
- `WARN_SCORE_THRESHOLD`: 30
- `BLOCK_SCORE_THRESHOLD`: 70

### Rate Limiting
- `ENABLE_RATE_LIMITING`: true
- `RATE_LIMIT_QUERIES_PER_MINUTE`: 100

### Anomaly Detection
- `ENABLE_ANOMALY_DETECTION`: true
- `ANOMALY_DETECTION_WINDOW_MINUTES`: 5

### Query Constraints
- `MAX_QUERY_LENGTH`: 10000
- `QUERY_TIMEOUT_SECONDS`: 30

## Logging & Monitoring

### Query Logs
Every query recorded with:
- Full query text
- Extracted features
- Risk score and breakdown
- Action taken
- Execution status
- Timestamp

### Alerts
Critical events generate alerts:
- Alert type (based on risk level)
- Severity level
- Reason message
- User and query reference

### Metrics Tracked
- Total users, queries, alerts
- Blocked/warned/allowed breakdown
- High-risk user identification
- Query distribution by type

## Performance Characteristics

**Query Processing Time**: ~50-100ms average
- Analysis: ~20ms
- Scoring: ~10ms
- Database ops: ~20-60ms

**Memory Usage**: ~100-200MB base
- User profiles cache: variable
- Recent patterns: ~50MB typical

**Database Size**: 
- ~1KB per query log
- ~500B per alert
- ~2KB per behavior profile

## Extension Points

### 1. Custom Detection Rules
Add new patterns to `QueryAnalyzer.SQL_INJECTION_PATTERNS`

### 2. Custom Scoring
Modify weights in `RiskScoringEngine`

### 3. Custom Anomaly Metrics
Extend `AnomalyDetector` with new detection methods

### 4. Custom Actions
Extend `DecisionAction` and add handlers in `DefenseAgent`

### 5. Custom Alerts
Modify alert creation logic in `DefenseAgent.execute_query_protection()`

## Deployment Considerations

### Production Checklist
- [ ] Use HTTPS/TLS
- [ ] Strong database credentials
- [ ] Log rotation configured
- [ ] Monitoring/alerting set up
- [ ] Regular backup strategy
- [ ] Rate limits tuned
- [ ] Whitelist/blacklist maintained
- [ ] User admin trained

### Scaling
- Add database connection pooling
- Implement query result caching
- Use CDN for dashboard
- Consider log archival
- Horizontal API scaling with load balancer

### High Availability
- Database replication
- Multiple API instances
- Session store (Redis)
- Log aggregation (ELK stack)

## Testing Strategy

### Unit Tests
- Feature extraction accuracy
- Risk scoring calculation
- Anomaly detection logic

### Integration Tests
- Full query processing pipeline
- Database operations
- API endpoints

### Security Tests
- Known injection patterns
- Edge cases
- Bypass attempts

See `TEST_QUERIES.md` for 30+ test cases.

---

**Last Updated**: January 2024
**Version**: 1.0.0
