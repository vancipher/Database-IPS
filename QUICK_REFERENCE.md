# Quick Reference Guide

## Installation (5 minutes)

```bash
# 1. Clone/open project
cd "Db project"

# 2. Run setup wizard
python setup.py

# 3. Start server
python main.py

# 4. Open dashboard
http://localhost:8000
```

## API Quick Reference

### Submit Query
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1, "query_text": "SELECT * FROM users"}'
```

### Get Query Logs
```bash
curl "http://localhost:8000/api/logs?user_id=1&hours_ago=24&limit=50"
```

### Get Alerts
```bash
curl "http://localhost:8000/api/alerts?severity=CRITICAL"
```

### View Dashboard Stats
```bash
curl "http://localhost:8000/api/dashboard/stats"
```

## Risk Scoring Reference

| Score Range | Level | Action | Color |
|------------|-------|--------|-------|
| 0-30 | LOW | ✓ ALLOW | 🟢 |
| 30-70 | HIGH | ⚠ WARN | 🟡 |
| 70+ | CRITICAL | ✗ BLOCK | 🔴 |

## Detection Examples

### Safe Queries (Allow)
```sql
SELECT * FROM users WHERE id = 1
SELECT u.id, u.name FROM users u JOIN orders o ON u.id = o.user_id
INSERT INTO users (name, email) VALUES ('john', 'john@example.com')
```

### Suspicious Queries (Warn)
```sql
SELECT * FROM passwords WHERE user_id = 1
SELECT * FROM users UNION SELECT * FROM admin_users
DELETE FROM users  -- Without WHERE clause
```

### Malicious Queries (Block)
```sql
SELECT * FROM users WHERE id = 1 OR '1'='1'
SELECT * FROM users; DROP TABLE users;
EXEC xp_cmdshell 'whoami'
```

## Configuration Quick Reference

**File**: `.env`

```ini
# Database connection
DATABASE_URL=postgresql://user:pass@localhost:5432/db

# Risk thresholds
BLOCK_SCORE_THRESHOLD=70      # Block if >= 70
WARN_SCORE_THRESHOLD=30       # Warn if >= 30

# Rate limiting
RATE_LIMIT_QUERIES_PER_MINUTE=100

# Anomaly detection
ANOMALY_DETECTION_WINDOW_MINUTES=5

# API settings
API_PORT=8000
DEBUG=true
```

## Testing Commands

### Run Full Test Suite
```bash
python test_api.py
# Select: 4 (all tests)
```

### Test Safe Queries
```bash
python test_api.py
# Select: 1
```

### Test SQL Injection Detection
```bash
python test_api.py
# Select: 3
```

### Interactive Mode
```bash
python test_api.py
# Select: 6
```

## Database Commands

### Initialize Database
```bash
python -c "from database import init_db; init_db()"
```

### Create User
```bash
python -c "
from database import SessionLocal
from models import User
db = SessionLocal()
user = User(username='testuser', email='test@example.com', is_admin=False)
db.add(user)
db.commit()
"
```

### View Logs
```bash
curl "http://localhost:8000/api/logs?limit=10"
```

## Security Management

### Add User to Blacklist
```bash
curl -X POST http://localhost:8000/api/blacklist \
  -H "Content-Type: application/json" \
  -d '{"username": "attacker", "reason": "Blocked"}'
```

### Add User to Whitelist
```bash
curl -X POST http://localhost:8000/api/whitelist \
  -H "Content-Type: application/json" \
  -d '{"username": "trusted", "description": "Trusted user"}'
```

### View Blacklist
```bash
curl http://localhost:8000/api/blacklist
```

## Common Issues & Fixes

### Port 8000 in use
```bash
# Change in .env:
API_PORT=8001
```

### Database connection error
```bash
# Check PostgreSQL running:
sudo systemctl status postgresql

# Test connection:
psql "postgresql://user:pass@localhost:5432/db"
```

### Module not found
```bash
# Activate virtual environment:
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# Reinstall dependencies:
pip install -r requirements.txt
```

## File Structure

```
Db project/
├── main.py                 # FastAPI app
├── config.py              # Settings
├── models.py              # Database models
├── query_analyzer.py      # Feature extraction
├── risk_scorer.py         # Risk calculation
├── anomaly_detector.py    # Behavior analysis
├── defense_agent.py       # Security orchestration
├── dashboard.html         # Web UI
├── test_api.py            # Test suite
├── SETUP.md              # Setup guide
├── README.md             # Overview
├── ARCHITECTURE.md       # Design docs
└── TEST_QUERIES.md       # Test cases
```

## Useful URLs

| Purpose | URL |
|---------|-----|
| Dashboard | http://localhost:8000 |
| API Query | http://localhost:8000/api/query |
| Query Logs | http://localhost:8000/api/logs |
| Alerts | http://localhost:8000/api/alerts |
| Statistics | http://localhost:8000/api/dashboard/stats |
| Health Check | http://localhost:8000/health |

## SQL Injection Patterns Detected

- `OR '1'='1'` - Boolean-based
- `UNION SELECT` - Union-based
- `; DROP TABLE` - Stacked queries
- `SLEEP(5)` - Time-based blind
- `--` or `/**/` - Comments
- `xp_cmdshell` - Extended procedures
- `CHAR()` or `CONVERT()` - Encoding
- `0x_hex` - Hex encoding

## Risk Score Calculation

```
Base Points:
- SQL injection patterns: +40 each
- Dangerous keywords: +20 each
- UNION operation: +15
- Sensitive table access: +30 each
- Extended procedure: +35
- Character encoding: +15
- Batch query: +15

Modifiers:
- Admin user: × 0.5 (more trusted)
- Anomaly detected: + (0-30 points)

Final:
- if score >= 70: BLOCK (red)
- if score >= 30: WARN (yellow)
- if score < 30: ALLOW (green)
```

## Response Format

### Query Submission Response
```json
{
  "query_id": 1,
  "user_id": 1,
  "action": "ALLOWED|WARNED|BLOCKED",
  "risk_score": 45.5,
  "reason": "Description of detected issues",
  "details": {
    "features": {...},
    "risk_assessment": {...}
  },
  "timestamp": "2024-01-15T10:30:00"
}
```

## Monitoring Commands

### Watch Real-time Logs
```bash
# Get recent logs
curl -s http://localhost:8000/api/logs?hours_ago=1 | python -m json.tool

# Get high-risk queries
curl -s "http://localhost:8000/api/logs?risk_min=70" | python -m json.tool
```

### Monitor Alerts
```bash
# Get unresolved alerts
curl -s "http://localhost:8000/api/alerts?is_resolved=false" | python -m json.tool
```

### View User Stats
```bash
# Get behavior profile
curl -s http://localhost:8000/api/behavior/1 | python -m json.tool
```

## Performance Tips

1. **Rate Limiting**: Adjust per your expected load
2. **Anomaly Window**: Increase for more users
3. **Database**: Add indexes if analyzing large datasets
4. **Logging**: Archive old logs after 30-90 days

## Support Resources

- **Setup Issues**: See SETUP.md
- **How It Works**: See ARCHITECTURE.md
- **Testing**: See TEST_QUERIES.md
- **General Info**: See README.md
- **Logs**: Check logs/agent.log file

---

**Quick Start**: Run `python setup.py` then `python main.py` then visit `http://localhost:8000`

**Questions?** See documentation files or test_api.py for examples.
