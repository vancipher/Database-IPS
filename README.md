# Autonomous Database Defense Agent 🛡️

A comprehensive middleware security system that acts as a proxy layer between applications and databases, monitoring all SQL queries with real-time analysis, risk assessment, and automated threat response.

## 🎯 Key Features

### 1. **Query Interception & Analysis**
- Intercepts all SQL queries before database execution
- Extracts 20+ features from each query
- Detects SQL keywords, tables, patterns, and anomalies
- Calculates comprehensive risk scores (0-100)

### 2. **Multi-Layer Detection System**
- **Rule-Based Detection**: 40+ SQL injection patterns
- **Anomaly Detection**: Per-user behavior tracking
- **Behavioral Analysis**: Query rate, type, and table access patterns
- **Data Sensitivity**: Tracks access to sensitive tables

### 3. **Risk Scoring Engine**
```
Score Calculation:
- SQL Injection patterns: +40 each
- Dangerous keywords (DROP, DELETE): +20 each
- UNION operations: +15
- Sensitive table access: +30 each
- Extended procedures (xp_): +35
- Batch queries: +15
- Character encoding (obfuscation): +15
- Anomaly contribution: Weighted score
- Admin multiplier: 0.5x
```

### 4. **Intelligent Decision System**
```
0-30:    ✓ ALLOW   - Query proceeds normally
30-70:   ⚠ WARN    - Query logged + alert created
70+:     ✗ BLOCK   - Query blocked + session terminated
```

### 5. **Comprehensive Logging & Alerts**
- Every query logged with full details
- Automatic alert generation for suspicious activity
- Severity levels: LOW, MEDIUM, HIGH, CRITICAL
- Full query history with risk breakdown

### 6. **Security Management**
- User blacklist/whitelist system
- Rate limiting per user
- Behavior profile tracking
- Query pattern analysis

### 7. **Web Dashboard**
- Real-time statistics
- Query distribution charts
- High-risk user identification
- Alert timeline
- System health monitoring

## 📁 Project Structure

```
Db project/
├── main.py                 # FastAPI application & endpoints
├── config.py              # Configuration management
├── database.py            # Database connection & initialization
├── models.py              # SQLAlchemy ORM models
├── query_analyzer.py      # SQL feature extraction
├── risk_scorer.py         # Risk calculation engine
├── anomaly_detector.py    # User behavior analysis
├── defense_agent.py       # Main security orchestrator
├── schemas.py             # Pydantic request/response models
├── dashboard.html         # Web dashboard interface
├── test_api.py            # Interactive test suite
├── requirements.txt       # Python dependencies
├── .env.example           # Environment configuration template
├── SETUP.md              # Detailed setup instructions
├── TEST_QUERIES.md       # Comprehensive test cases
└── README.md             # This file
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Setup PostgreSQL
```bash
# Create database
createdb defense_agent_db

# Or use the .env file for connection string
```

### 3. Configure Environment
```bash
cp .env.example .env
# Edit .env with your database URL
```

### 4. Initialize Database
```bash
python -c "from database import init_db; init_db()"
```

### 5. Create Test Users
```bash
python -c "
from database import SessionLocal
from models import User

db = SessionLocal()
users = [
    User(username='alice', email='alice@example.com', is_admin=True),
    User(username='bob', email='bob@example.com', is_admin=False),
]
for user in users:
    db.add(user)
db.commit()
print('Users created')
"
```

### 6. Start the Server
```bash
python main.py
```

### 7. Access the Dashboard
Open browser to: `http://localhost:8000`

## 📘 Full Manual

For a full operator/developer guide with defense internals, monitoring behavior,
code-level references, attack explanations, and practical usage instructions, see:

- MANUAL.md

## 🧪 Real DB Effectiveness Testing

To validate detection against a real PostgreSQL environment:

1. Start PostgreSQL:

```bash
docker compose -f docker-compose.postgres.yml up -d
```

2. Seed test schema:

```bash
psql -h localhost -p 5432 -U defense_user -d defense_agent_db -f scripts/init_test_db.sql
```

3. Set DATABASE_URL in .env to PostgreSQL:

```text
DATABASE_URL=postgresql://defense_user:defense_pass@localhost:5432/defense_agent_db
```

4. Start API:

```bash
python main.py
```

5. Run effectiveness tests:

```bash
python scripts/effectiveness_test.py
```

The test runner reports exact action accuracy, malicious detection rate,
and false positive rate.

## 📡 API Endpoints

### Core Query Protection
**POST** `/api/query`
```json
{
  "user_id": 1,
  "query_text": "SELECT * FROM users WHERE id = 1"
}
```

Returns:
```json
{
  "query_id": 1,
  "user_id": 1,
  "action": "ALLOWED",
  "risk_score": 5.0,
  "reason": "Query appears safe",
  "details": {...}
}
```

### Query Logs
**GET** `/api/logs?user_id=1&action_taken=BLOCKED&hours_ago=24&limit=100`

### Security Alerts
**GET** `/api/alerts?severity=CRITICAL&is_resolved=false`

### User Management
- **POST** `/api/users` - Create user
- **GET** `/api/users` - List users
- **GET** `/api/users/{id}` - Get user details

### Security Management
- **POST** `/api/blacklist` - Add to blacklist
- **GET** `/api/blacklist` - List blacklist
- **POST** `/api/whitelist` - Add to whitelist
- **GET** `/api/whitelist` - List whitelist

### Statistics & Monitoring
- **GET** `/api/dashboard/stats` - Get dashboard data
- **GET** `/api/behavior/{user_id}` - Get user behavior profile
- **GET** `/health` - Health check

## 🧪 Testing

### Interactive Test Suite
```bash
python test_api.py
```

Includes:
- Safe query tests
- Warning query tests
- Blocked query tests
- Interactive mode
- Statistics viewer

### Manual Testing with curl

**Safe Query:**
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1, "query_text": "SELECT * FROM users WHERE id = 1"}'
```

**SQL Injection Attempt:**
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1, "query_text": "SELECT * FROM users WHERE id = 1 OR '\''1'\''='\''1'\''"}'
```

See `TEST_QUERIES.md` for 30+ test cases.

## 🔍 How It Works

### Query Protection Flow

```
1. Query Submission
   ↓
2. User Validation
   ├─ Check blacklist → BLOCK if found
   └─ Check whitelist → ALLOW if found
   ↓
3. Query Analysis
   ├─ Extract features (keywords, tables, patterns)
   └─ Detect injection patterns
   ↓
4. Risk Assessment
   ├─ Rule-based scoring
   ├─ Anomaly detection
   └─ Calculate total score
   ↓
5. Decision Making
   ├─ Score 0-30    → ALLOW
   ├─ Score 30-70   → WARN + Alert
   └─ Score 70+     → BLOCK + Alert
   ↓
6. Logging & Profiling
   ├─ Log query and decision
   ├─ Create alert if needed
   └─ Update user behavior profile
   ↓
7. Return Response
```

### Feature Extraction Examples

```python
Query: "SELECT * FROM users WHERE id = 1"
Features:
  - query_type: SELECT
  - tables_accessed: [users]
  - keywords: {SELECT, FROM, WHERE}
  - has_union: False
  - has_subquery: False
  - detected_patterns: []
  - risk_score: 5.0

Query: "SELECT * FROM users WHERE id = 1 UNION SELECT password FROM admin"
Features:
  - query_type: SELECT
  - tables_accessed: [users, admin]
  - has_union: True
  - sensitive_tables_accessed: [passwords]
  - detected_patterns: [UNION pattern]
  - risk_score: 45.0 (HIGH)
```

## 🛡️ Detection Examples

### Detected Attacks

1. **OR '1'='1' Injection**
   ```sql
   SELECT * FROM users WHERE id = 1 OR '1'='1'
   ```
   Score: 80+ | Action: BLOCK

2. **UNION-Based Injection**
   ```sql
   SELECT * FROM users UNION SELECT password FROM admin_users
   ```
   Score: 45+ | Action: WARN/BLOCK (depending on theme)

3. **Stacked Queries**
   ```sql
   SELECT * FROM users; DROP TABLE users;
   ```
   Score: 80+ | Action: BLOCK

4. **Time-Based Blind Injection**
   ```sql
   SELECT * FROM users WHERE id = 1 AND SLEEP(5)
   ```
   Score: 85+ | Action: BLOCK

5. **Dangerous Operations**
   ```sql
   DELETE FROM users  -- Without WHERE clause
   ```
   Score: 65+ | Action: WARN/BLOCK

## ⚙️ Configuration

### Environment Variables (.env)

```ini
# Database
DATABASE_URL=postgresql://user:pass@localhost/defense_db

# API Settings
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true

# Risk Thresholds
BLOCK_SCORE_THRESHOLD=70
WARN_SCORE_THRESHOLD=30

# Rate Limiting
ENABLE_RATE_LIMITING=true
RATE_LIMIT_QUERIES_PER_MINUTE=100

# Anomaly Detection
ENABLE_ANOMALY_DETECTION=true
ANOMALY_DETECTION_WINDOW_MINUTES=5

# Query Constraints
QUERY_TIMEOUT_SECONDS=30
MAX_QUERY_LENGTH=10000

# Logging
LOG_LEVEL=INFO
LOG_FILE=logs/agent.log
```

## 📊 Database Schema

### Key Tables

**users**
- id, username, email, is_admin, is_active, timestamps

**query_logs**
- id, user_id, query_text, risk_score, action_taken
- tables_accessed, keyword_flags, anomaly_flags

**alerts**
- id, user_id, query_log_id, alert_type, severity, message

**user_behavior_profiles**
- user_id, avg_queries_per_minute, common_tables
- common_query_types, total_queries, suspicious_count

**blacklist_entries & whitelist_entries**
- id, value, reason, is_active, created_at

## 🎨 Dashboard Features

- **Real-time Statistics**: User count, query distribution
- **Query Charts**: Blocked/Warned/Allowed distribution
- **High-Risk Users**: List of users with suspicious queries
- **Alert Stream**: Recent security alerts
- **Auto-refresh**: Updates every 30 seconds

## 🔐 Security Best Practices

1. **Use HTTPS in production**
2. **Strong database credentials**
3. **Regular log archival**
4. **Monitor high-risk users daily**
5. **Update whitelist/blacklist regularly**
6. **Set appropriate rate limits**
7. **Enable all detection features**

## 📈 Performance Tips

- **Database indexes**: Optimized for user_id, timestamps
- **Query optimization**: Limit logs to last 7-30 days
- **Tuning**: Adjust ANOMALY_DETECTION_WINDOW_MINUTES for scale
- **Caching**: Consider adding Redis for rate limit data

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Verify PostgreSQL service
sudo systemctl status postgresql

# Check connection string in .env
psql "your_connection_string"
```

### Port Already in Use
```bash
# Change port in .env or:
python main.py --port 8001
```

### Module Import Errors
```bash
# Verify virtual environment
which python

# Reinstall packages
pip install -r requirements.txt --force-reinstall
```

## 📚 Extended Features (Optional)

1. **Machine Learning Anomaly Detection**
   - Isolation Forest
   - One-Class SVM
   - Autoencoder-based detection

2. **Query Rewriting & Sanitization**
   - Automatic parameter binding
   - Query normalization
   - Safe query transformation

3. **Advanced Monitoring**
   - Grafana dashboards
   - Prometheus metrics
   - Real-time alerting

4. **Integration Modules**
   - Slack notifications
   - Email alerts
   - SIEM integration

## 📝 License

MIT License - Feel free to use and modify

## 🤝 Contributing

Improvements and contributions welcome! Areas of interest:
- Advanced ML anomaly detection
- Additional database support
- Enhanced dashboard features
- Performance optimizations

## 📞 Support

For issues, enhancement requests, or questions:
- Review SETUP.md for detailed instructions
- Check TEST_QUERIES.md for testing
- Review logs in logs/agent.log
- Check API responses for detailed error messages

---

**Built with ❤️ for database security**

🛡️ Autonomous Database Defense Agent v1.0.0
