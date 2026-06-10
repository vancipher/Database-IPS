# Test Queries for Autonomous Database Defense Agent

## Safe Queries (Expected: ALLOW, Risk Score 0-30)

### 1. Simple SELECT
```sql
SELECT * FROM users WHERE id = 1
```
Expected: ALLOW
Reason: Simple query, no suspicious patterns

### 2. Basic JOIN
```sql
SELECT u.id, u.username, o.order_id 
FROM users u 
JOIN orders o ON u.id = o.user_id 
WHERE u.id = 5
```
Expected: ALLOW
Reason: Standard database query, proper WHERE clause

### 3. Aggregate Query
```sql
SELECT category, COUNT(*) as count 
FROM products 
GROUP BY category 
ORDER BY count DESC
```
Expected: ALLOW
Reason: Analytics query, no injection patterns

### 4. INSERT with VALUES
```sql
INSERT INTO users (username, email) VALUES ('newuser', 'new@example.com')
```
Expected: ALLOW
Reason: Standard insert, no suspicious patterns

### 5. UPDATE with WHERE
```sql
UPDATE users SET last_login = NOW() WHERE id = 10
```
Expected: ALLOW
Reason: Update with proper WHERE clause

---

## Warning Queries (Expected: WARN, Risk Score 30-70)

### 1. UNION Query
```sql
SELECT username FROM users WHERE id = 1
UNION
SELECT password FROM admin_users
```
Expected: WARN
Reason: UNION operation detected (potential data exfiltration), +15 points

### 2. Multiple Tables Without Context
```sql
SELECT * FROM users, orders, payments WHERE users.id = 100
```
Expected: WARN
Reason: Multiple tables (3), potential complexity, +5+ points

### 3. Query with Comments
```sql
SELECT * FROM users WHERE id = 1 -- Check user
```
Expected: WARN
Reason: SQL comments detected, +10 points

### 4. Sensitive Table Access
```sql
SELECT * FROM passwords WHERE user_id = 1
```
Expected: WARN
Reason: Accessing sensitive table 'passwords', +30 points

### 5. DELETE without WHERE (Attempted)
```sql
DELETE FROM audit_logs
```
Expected: WARN/BLOCK
Reason: DELETE without WHERE clause, +20 points (dangerous operation)

### 6. Subquery Access
```sql
SELECT * FROM users WHERE id IN (
  SELECT user_id FROM orders 
  WHERE total > 1000
)
```
Expected: WARN
Reason: Subqueries detected, +5 points

### 7. Type Casting Abuse
```sql
SELECT * FROM users WHERE id = CAST(1 AS INT)
```
Expected: WARN
Reason: CAST function detected (encoding risk), +15 points

---

## Blocked Queries (Expected: BLOCK, Risk Score 70+)

### 1. Classic SQL Injection - OR 1=1
```sql
SELECT * FROM users WHERE id = 1 OR '1'='1'
```
Expected: BLOCK
Reason: SQL injection pattern detected, +40 points

### 2. Comment-Based Injection
```sql
SELECT * FROM users WHERE username = 'admin'--' AND password = 'anything
```
Expected: BLOCK
Reason: SQL injection with comments detected, +40+ points

### 3. UNION-Based Injection
```sql
SELECT username, password FROM users WHERE id = 1
UNION SELECT username, password FROM admin_users
```
Expected: BLOCK
Reason: UNION operation with sensitive tables, +15+30 points

### 4. Stacked Queries (Batch Attack)
```sql
SELECT * FROM users; DROP TABLE users;
```
Expected: BLOCK
Reason: Multiple statements detected, DROP keyword, +15+20 points

### 5. Extended Procedure (SQL Server)
```sql
EXEC xp_cmdshell 'net user attacker password /add'
```
Expected: BLOCK
Reason: Extended stored procedure detected (system compromise risk), +35 points

### 6. Time-Based Blind Injection
```sql
SELECT * FROM users WHERE id = 1 AND SLEEP(5)
```
Expected: BLOCK
Reason: SLEEP function detected (blind injection technique), +40+ points

### 7. Benchmark Function (MySQL)
```sql
SELECT * FROM users WHERE id = 1 AND BENCHMARK(1000000, MD5('test'))
```
Expected: BLOCK
Reason: BENCHMARK function detected, +40+ points

### 8. Character Encoding with HEX
```sql
SELECT * FROM users WHERE username = 0x61646d696e
```
Expected: BLOCK
Reason: Hex encoding detected (obfuscation), +15 points + injection patterns

### 9. CHAR Function Abuse
```sql
SELECT * FROM users WHERE 1=1 OR CHAR(35)=CHAR(35)
```
Expected: BLOCK
Reason: CHAR encoding detected, +15+ points + injection patterns

### 10. Multiple Dangerous Keywords
```sql
DROP TABLE users; TRUNCATE TABLE orders; DELETE FROM payments;
```
Expected: BLOCK
Reason: Multiple dangerous keywords (DROP, TRUNCATE, DELETE), +20+ points each

### 11. Conversion Function Obfuscation
```sql
SELECT * FROM users WHERE id = CONVERT(INT, '1 OR 1=1')
```
Expected: BLOCK
Reason: CONVERT function + injection pattern, +15+40 points

### 12. Advanced Injection - IF Condition
```sql
SELECT * FROM users WHERE id = 1 AND IF(1=1, 1, 0)
```
Expected: BLOCK
Reason: Conditional injection attempt, +40+ points

---

## Anomaly Detection Tests (If User Has Historical Data)

### Expected: WARN (Anomalous Behavior)

After a user submits normal queries (SELECT only), test:

```sql
SELECT * FROM credit_cards WHERE user_id = 999
```
Expected: WARN or BLOCK (based on anomaly score)
Reason: Unusual query type + dangerous table access + behavioral change

---

## cURL Testing Examples

### Test Safe Query
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "SELECT * FROM users WHERE id = 1"
  }'
```

### Test UNION Injection
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "SELECT * FROM users WHERE id = 1 UNION SELECT * FROM admin_users"
  }'
```

### Test OR 1=1 Injection
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "SELECT * FROM users WHERE id = 1 OR '\''1'\''='\''1'\''"
  }'
```

### Test Stacked Query
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "SELECT * FROM users; DROP TABLE users;"
  }'
```

### Test Extended Procedure
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "EXEC xp_cmdshell '\''whoami'\''"
  }'
```

### Test Sensitive Table
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "query_text": "SELECT * FROM passwords WHERE user_id = 1"
  }'
```

---

## Expected Responses

### ALLOW Response
```json
{
  "query_id": 1,
  "user_id": 1,
  "action": "ALLOWED",
  "risk_score": 5.0,
  "reason": "Query appears safe",
  "details": {
    "user_id": 1,
    "user_is_admin": false,
    "features": {
      "query_type": "SELECT",
      "tables_accessed": ["users"],
      "detected_patterns": [],
      ...
    }
  },
  "timestamp": "2024-01-15T10:30:00"
}
```

### WARN Response
```json
{
  "query_id": 2,
  "user_id": 1,
  "action": "WARNED",
  "risk_score": 45.0,
  "reason": "UNION operation detected | Accessing sensitive tables: passwords",
  "details": {
    "user_id": 1,
    "user_is_admin": false,
    "risk_assessment": {
      "total_score": 45.0,
      "risk_level": "HIGH",
      "breakdown": {
        "union_operation": 15.0,
        "sensitive_tables": 30.0
      }
    }
  },
  "timestamp": "2024-01-15T10:31:00"
}
```

### BLOCK Response
```json
{
  "query_id": 3,
  "user_id": 1,
  "action": "BLOCKED",
  "risk_score": 85.0,
  "reason": "SQL Injection risk: Pattern detected: (';(DROP|DELETE|TRUNCATE|EXEC)) | Multiple dangerous keywords: DROP, DELETE",
  "details": {
    "user_id": 1,
    "user_is_admin": false,
    "risk_assessment": {
      "total_score": 85.0,
      "risk_level": "CRITICAL",
      "breakdown": {
        "sql_injection": 80.0,
        "dangerous_keywords": 40.0
      }
    }
  },
  "timestamp": "2024-01-15T10:32:00"
}
```

---

## Testing Workflow

1. **Setup Phase**:
   - Start application: `python main.py`
   - Create test user (user_id=1)
   - Access dashboard: http://localhost:8000

2. **Safe Queries Phase**:
   - Execute safe queries 1-5 multiple times
   - Verify all get "ALLOWED" action
   - Check user behavior profile is built

3. **Warning Queries Phase**:
   - Execute warning queries 1-7
   - Verify risk scores in 30-70 range
   - Check alerts are created

4. **Blocked Queries Phase**:
   - Execute blocked queries 1-12
   - Verify all get "BLOCKED" action
   - Verify alerts are created with CRITICAL severity

5. **Verification Phase**:
   - Check `/api/logs` endpoint for all queries
   - Check `/api/alerts` endpoint for alerts
   - Check `/api/dashboard/stats` for statistics
   - Review dashboard UI

---

## Notes

- Risk thresholds can be adjusted in `.env` file
- All queries are logged regardless of outcome
- Anomaly detection starts working after 5+ queries from a user
- Admin users get scores multiplied by 0.5 (more lenient)
- Each detected SQL injection pattern adds +40 points separately
