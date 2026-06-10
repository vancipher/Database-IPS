# Database Defense Agent - User and Operator Manual

## 1. What this system does

This software sits between an application and a database query path and decides whether each SQL query should be:
- ALLOWED
- WARNED
- BLOCKED

It is not just a logger. It performs active prevention decisions before a query is considered safe.

## 2. What this system monitors

For every submitted query, the system monitors:
- Query structure and SQL keywords
- Dangerous operations such as DROP, DELETE misuse, UNION abuse
- Sensitive table access (for example credentials/tokens)
- SQL injection signatures and obfuscation patterns
- User behavior drift (anomaly score)
- Query volume and burst rate per user

Main code locations:
- Query feature extraction: query_analyzer.py
- Risk computation: risk_scorer.py
- Behavior anomaly detection: anomaly_detector.py
- Final decision orchestration: defense_agent.py
- API endpoints and dashboard stats: main.py

## 3. How the defense pipeline works

### Step A - Interception
Incoming query requests are received through:
- POST /api/query in main.py

### Step B - User and policy gates
In defense_agent.py, execute_query_protection checks:
- Unknown user -> BLOCK
- Blacklist membership -> BLOCK
- Whitelist membership -> ALLOW shortcut

### Step C - Query analysis
QueryAnalyzer analyzes SQL into features such as:
- query_type
- tables_accessed
- detected_patterns
- has_union, has_subquery, has_comment, is_batch

### Step D - Rate limit and anomaly checks
DefenseAgent performs:
- per-user recent query count check
- anomaly detection versus historical behavior profile

### Step E - Risk score
RiskScoringEngine calculates total risk score using weighted factors:
- injection pattern score
- dangerous keyword score
- sensitive data access score
- anomaly contribution

### Step F - Decision and response
Thresholds from config.py:
- score <= WARN threshold: ALLOW
- WARN < score <= BLOCK threshold: WARN
- score > BLOCK threshold: BLOCK

### Step G - Monitoring artifacts
System writes:
- QueryLog rows
- Alert rows for suspicious/blocked activity
- Updated UserBehaviorProfile

## 4. Attack types and how detection reacts

### SQL Injection
Typical indicators:
- OR 1=1
- UNION SELECT abuse
- comment-based bypass patterns

Expected reaction:
- High score from pattern engine
- usually WARN or BLOCK depending on payload

### Brute Force style query abuse
Typical indicators:
- repeated authentication-style query attempts
- aggressive user retry patterns

Expected reaction:
- anomaly score rises
- rate-limit and suspicious behavior can push to WARN/BLOCK

### Query Flooding / Denial behavior
Typical indicators:
- high frequency query bursts in short windows

Expected reaction:
- rate limit check in defense_agent.py triggers BLOCK path when exceeded

## 5. How to use the software

### Backend API operation
1. Start API server
2. Create users
3. Submit queries through POST /api/query
4. Inspect logs via GET /api/logs
5. Inspect alerts via GET /api/alerts
6. Inspect system stats via GET /api/dashboard/stats

### Frontend simulation operation
In the Simulation page:
- Choose Data Source:
  - Synthetic Simulation
  - Real Backend API
- Choose attack profile (including Mixed)
- Start simulation
- Watch Query Rate, Attack Distribution, and Traffic Flow update from live telemetry source

## 6. Built with and dependencies

### Backend stack
- FastAPI
- SQLAlchemy
- Pydantic
- Uvicorn
- psycopg2-binary
- python-dotenv
- Jinja2
- Requests and PrettyTable (testing utilities)

Defined in requirements.txt.

### Frontend stack
- React 18
- Framer Motion
- Recharts
- Tailwind CSS
- i18next + react-i18next
- Lucide React

Defined in frontend/package.json.

## 7. Real database test environment (recommended)

This repository now includes:
- docker-compose.postgres.yml
- scripts/init_test_db.sql
- scripts/effectiveness_test.py

Use this to run realistic detection evaluation against a real PostgreSQL instance used by the defense API metadata layer.

## 8. Real DB setup and effectiveness test

### A. Start PostgreSQL in Docker
Run from project root:

docker compose -f docker-compose.postgres.yml up -d

### B. Optional: initialize app data tables for realistic query context
Apply SQL seed:

psql -h localhost -p 5432 -U defense_user -d defense_agent_db -f scripts/init_test_db.sql

Password is set in docker-compose.postgres.yml.

### C. Configure backend to use PostgreSQL
Set DATABASE_URL in your .env:

postgresql://defense_user:defense_pass@localhost:5432/defense_agent_db

### D. Start API
python main.py

### E. Run effectiveness evaluation
python scripts/effectiveness_test.py

The script will:
- ensure test users exist
- submit safe and malicious queries
- compare expected vs actual actions
- report:
  - exact action accuracy
  - malicious detection rate (WARN/BLOCK)
  - false positive rate

## 9. How to interpret effectiveness output

Key metrics:
- Exact action accuracy:
  percent of tests where expected action exactly matched result
- Malicious detection rate:
  percent of malicious queries that were at least WARN or BLOCK
- False positive rate:
  percent of safe queries that were not ALLOWED

Recommended target baseline:
- malicious detection rate > 90%
- false positive rate < 10%

Tune thresholds in config.py if needed.

## 10. Relevant code map for defenders and developers

- API interception: main.py -> submit_query
- Core decision engine: defense_agent.py -> execute_query_protection
- Pattern extraction: query_analyzer.py -> analyze
- Risk model: risk_scorer.py -> calculate_risk
- Behavior model: anomaly_detector.py -> detect_anomaly
- Logs endpoint: main.py -> get_logs
- Alerts endpoint: main.py -> get_alerts
- Dashboard stats endpoint: main.py -> get_dashboard_stats
- Frontend telemetry wiring: frontend/src/context/SimulationContext.jsx
- Frontend charts: frontend/src/components/Charts.jsx
- Frontend traffic graph: frontend/src/components/TrafficVisualization.jsx

## 11. Security testing warning

Use attack tests only in isolated local/dev environments. Do not run these tests against production systems without explicit authorization and controls.
