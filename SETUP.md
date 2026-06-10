# Autonomous Database Defense Agent - Setup Guide

## Overview
This is a comprehensive database security middleware that acts as a proxy between client applications and databases. It analyzes SQL queries in real-time, assigns risk scores, detects anomalies, and decides whether to allow, warn, or block queries.

## Architecture

### Components
1. **Query Analyzer** - Extracts features from SQL queries (keywords, tables, patterns)
2. **Risk Scoring Engine** - Calculates risk scores based on detected features
3. **Anomaly Detector** - Tracks user behavior and detects unusual patterns
4. **Defense Agent** - Orchestrates the entire security pipeline
5. **FastAPI Application** - RESTful API for query submission and monitoring
6. **Dashboard** - Web-based monitoring interface

## Prerequisites

- Python 3.8 or higher
- PostgreSQL 12+ (or MySQL 5.7+)
- pip package manager
- Virtual environment (recommended)

## Installation Steps

### 1. Create Python Virtual Environment

```bash
cd "Db project"
python -m venv venv

# On Windows:
venv\Scripts\activate

# On Linux/Mac:
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Setup PostgreSQL Database

**On Windows with pgAdmin or psql:**

```sql
-- Create database
CREATE DATABASE defense_agent_db;

-- Create user (optional, for security)
CREATE USER defense_agent WITH PASSWORD 'your_secure_password';

-- Grant permissions
ALTER ROLE defense_agent SET client_encoding TO 'utf8';
ALTER ROLE defense_agent SET default_transaction_isolation TO 'read committed';
ALTER ROLE defense_agent SET default_transaction_deferrable TO on;
ALTER ROLE defense_agent SET default_transaction_read_only TO off;
GRANT ALL PRIVILEGES ON DATABASE defense_agent_db TO defense_agent;
```

**On Linux/Mac:**

```bash
# Start PostgreSQL service
sudo systemctl start postgresql

# Connect to PostgreSQL
sudo -u postgres psql

# Then run the SQL commands above
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

Edit `.env`:

```
DATABASE_URL=postgresql://defense_agent:your_secure_password@localhost:5432/defense_agent_db
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true
```

### 5. Initialize Database

```bash
python -c "from database import init_db; init_db()"
```

This creates all tables defined in `models.py`.

### 6. Create Initial Users

Run this script to create test users:

```bash
python -c "
from database import SessionLocal
from models import User

db = SessionLocal()

users = [
    User(username='alice', email='alice@example.com', is_admin=True),
    User(username='bob', email='bob@example.com', is_admin=False),
    User(username='charlie', email='charlie@example.com', is_admin=False),
]

for user in users:
    db.add(user)

db.commit()
print('Users created successfully')
"
```

## Running the Application

### Start the Server

```bash
python main.py
```

Or using uvicorn directly:

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The application will start at `http://localhost:8000`

### Access the Dashboard

Navigate to: `http://localhost:8000`

## API Endpoints

### User Management
- `POST /api/users` - Create new user
- `GET /api/users` - List all users
- `GET /api/users/{user_id}` - Get user details

### Query Protection (Main Endpoint)
- `POST /api/query` - Submit SQL query for analysis and protection

Example request:
```json
{
  "user_id": 1,
  "query_text": "SELECT * FROM users WHERE id = 1"
}
```

### Query Logs & Monitoring
- `GET /api/logs` - Retrieve query logs with filters
- `GET /api/logs/{log_id}` - Get specific query log
- `GET /api/alerts` - Retrieve security alerts
- `POST /api/alerts/{alert_id}/resolve` - Mark alert as resolved

### Security Management
- `POST /api/blacklist` - Add user to blacklist
- `GET /api/blacklist` - List blacklisted users
- `POST /api/whitelist` - Add user to whitelist
- `GET /api/whitelist` - List whitelisted users

### Behavior Profiling
- `GET /api/behavior/{user_id}` - Get user's behavior profile

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /` - View HTML dashboard

### Health Check
- `GET /health` - Check API health status

## How Detection Works

### 1. Feature Extraction

The Query Analyzer extracts:
- **Query Type**: SELECT, INSERT, UPDATE, DELETE, etc.
- **Tables Accessed**: All tables in FROM, JOIN, INTO clauses
- **SQL Keywords**: All extracted keywords from the query
- **Patterns**: UNION, subqueries, comments, encoding
- **Special Markers**: Injection patterns, batch queries, dangerous keywords

### 2. Rule-Based Detection

High-risk patterns:
- **SQL Injection**: OR '1'='1', UNION SELECT, comment sequences
- **Dangerous Operations**: DROP, DELETE without WHERE clause
- **Privilege Escalation**: Extended procedures (xp_), multiple tables
- **Data Exfiltration**: UNION queries, sensitive table access
- **Obfuscation**: Char encoding, hex encoding, type casting

### 3. Anomaly Detection

Per-user behavior tracking:
- **Query Rate**: Sudden spikes in query frequency
- **Query Types**: Access to unusual query types
- **Table Access**: Queries accessing unknown tables
- **Pattern Changes**: Rare query patterns in history

### 4. Risk Scoring

Score breakdown (0-100):
- SQL Injection patterns: +40 per pattern (max 80)
- Dangerous keywords: +20 per keyword
- UNION operations: +15
- Sensitive table access: +30 per table
- Batch queries: +15
- Character encoding: +15
- Extended procedures: +35
- Anomaly score: Weighted contribution
- Admin multiplier: 0.5x (admins get lower scores)

### 5. Decision Logic

```
Score 0-30:   ALLOW - Query is safe
Score 30-70:  WARN  - Log query but allow execution, create alert
Score 70+:    BLOCK - Block query, terminate session, create alert
```

## Security Features

### 1. Query Interception
All queries pass through the defense agent before database execution.

### 2. Blacklist/Whitelist
- **Blacklist**: Block specific users regardless of query
- **Whitelist**: Auto-allow trusted users

### 3. Rate Limiting
Prevent brute-force attacks by limiting queries per user per minute.

### 4. User Behavior Profiles
Track:
- Average queries per minute
- Most common query types
- Most common tables accessed
- Historical suspicion rate

### 5. Logging & Alerts
Every query is logged with:
- Timestamp
- User ID
- Query text
- Risk score
- Action taken
- Extracted features

Automated alerts for high-risk queries trigger immediately.

## Testing

### Sample Test Queries

See `test_queries.txt` for comprehensive test cases.

Quick test with curl:

```bash
# Safe query
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "SELECT * FROM users WHERE id = 1"
  }'

# Suspicious query
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "DROP TABLE users"
  }'

# SQL Injection attempt
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "SELECT * FROM users WHERE id = 1 OR \"1\"=\"1\""
  }'
```

## Configuration Options

Edit `.env` to customize:

```ini
# Risk thresholds
BLOCK_SCORE_THRESHOLD=70        # Score above this blocks query
WARN_SCORE_THRESHOLD=30         # Score above this creates warning

# Rate limiting
ENABLE_RATE_LIMITING=true
RATE_LIMIT_QUERIES_PER_MINUTE=100

# Anomaly detection
ENABLE_ANOMALY_DETECTION=true
ANOMALY_DETECTION_WINDOW_MINUTES=5

# Query constraints
QUERY_TIMEOUT_SECONDS=30
MAX_QUERY_LENGTH=10000
```

## Database Schema

### Users
- `id` (Primary Key)
- `username` (Unique)
- `email` (Unique)
- `is_admin` (Boolean)
- `is_active` (Boolean)
- `created_at`, `updated_at` (Timestamps)

### QueryLog
- `id` (Primary Key)
- `user_id` (Foreign Key)
- `query_text` (Full SQL query)
- `risk_score` (Calculated score)
- `action_taken` (ALLOWED, BLOCKED, WARNED)
- `tables_accessed` (JSON array)
- `is_anomalous` (Boolean)
- Additional feature flags

### Alert
- `id` (Primary Key)
- `user_id` (Foreign Key)
- `query_log_id` (Foreign Key)
- `alert_type` (Risk level)
- `severity` (LOW, MEDIUM, HIGH, CRITICAL)
- `message` (Alert description)
- `is_resolved` (Boolean)

### UserBehaviorProfile
- `user_id` (Unique Foreign Key)
- `avg_queries_per_minute` (Float)
- `common_query_types` (JSON)
- `common_tables` (JSON)
- `total_queries` (Integer)
- `suspicious_queries` (Integer)

### BlacklistEntry & WhitelistEntry
- `id` (Primary Key)
- `entry_type` (USER, PATTERN, etc.)
- `value` (The entry value)
- `is_active` (Boolean)
- `created_at` (Timestamp)

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running: `sudo systemctl status postgresql`
- Check credentials in `.env` file
- Ensure database exists: `createdb defense_agent_db`

### Port Already in Use
```bash
# Change API_PORT in .env file or:
python main.py --port 8001
```

### Module Not Found
```bash
# Ensure virtual environment is activated:
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate      # Windows

# Reinstall dependencies:
pip install -r requirements.txt
```

### Dashboard Not Loading
- Ensure `dashboard.html` is in the same directory as `main.py`
- Clear browser cache (Ctrl+Shift+Delete)
- Check browser console for errors (F12)

## Performance Considerations

1. **Database Indexes**: Queries are indexed on user_id, timestamps, and action_taken
2. **Query Optimization**: Consider archiving old logs after 90 days
3. **Anomaly Detection Window**: Increase ANOMALY_DETECTION_WINDOW_MINUTES for larger deployments
4. **Rate Limiting**: Tune RATE_LIMIT_QUERIES_PER_MINUTE based on expected usage

## Security Best Practices

1. **Change default admin password** if using actual passwords
2. **Use strong DATABASE_URL credentials**
3. **Enable HTTPS** in production
4. **Regular log archival** to prevent database bloat
5. **Monitor high-risk users** daily
6. **Update blacklist** proactively based on alerts
7. **Use whitelisting** for known good queries from trusted sources

## Next Steps

1. Deploy to production environment
2. Configure actual database with proper credentials
3. Set up log rotation/archival system
4. Create monitoring dashboards (Grafana, etc.)
5. Implement advanced ML-based anomaly detection
6. Add query rewriting/sanitization capabilities

## Support & Contributions

For issues or improvements, refer to the code documentation and error logs.

Happy defending! 🛡️
