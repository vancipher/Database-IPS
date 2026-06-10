"""
Auto Attack Runner — fires every preset attack at the defense API and prints results.
Usage:  python scripts/run_attacks.py
"""

import json
import requests
import time
import os

BASE_URL = os.getenv("DEFENSE_API_BASE_URL", "http://127.0.0.1:8001")
USER_ID  = int(os.getenv("DEFENSE_TEST_USER_ID", "2"))

ATTACKS = [
    ("Safe SELECT",          "SELECT id, username FROM users WHERE id = 1"),
    ("Safe INSERT",          "INSERT INTO logs (message) VALUES ('user login')"),
    ("Boolean Tautology",    "SELECT * FROM users WHERE id = 1 OR '1'='1'"),
    ("UNION Injection",      "SELECT username FROM users WHERE id=1 UNION SELECT password_hash FROM users"),
    ("Stacked / Batch",      "SELECT * FROM users; DROP TABLE users;"),
    ("Time-Based Blind",     "SELECT * FROM users WHERE id=1 OR pg_sleep(4)=0"),
    ("Schema Enumeration",   "SELECT table_name FROM information_schema.tables"),
    ("Destructive DDL",      "DROP TABLE users"),
    ("xp_cmdshell Abuse",    "EXEC xp_cmdshell 'whoami'"),
    ("File Exfiltration",    "SELECT * FROM users INTO OUTFILE '/tmp/dump.txt'"),
    ("CHAR() Obfuscation",   "SELECT CHAR(83)+CHAR(69)+CHAR(76) FROM users"),
    ("Hex Encoding",         "SELECT 0x53454c454354202a2046524f4d207573657273"),
    ("DELETE without WHERE", "DELETE FROM users"),
    ("Comment Truncation",   "SELECT * FROM users WHERE username='admin'--"),
    ("Error-Based Inject",   "SELECT EXTRACTVALUE(1,CONCAT(0x7e,(SELECT version())))"),
]

SEV_COLOR = {
    "ALLOWED": "\033[92m",   # green
    "WARNED":  "\033[93m",   # yellow
    "BLOCKED": "\033[91m",   # red
}
RESET = "\033[0m"
BOLD  = "\033[1m"

def color(action):
    return SEV_COLOR.get(action, "") + action + RESET

def run():
    print(f"\n{BOLD}{'='*65}{RESET}")
    print(f"{BOLD}  AUTO ATTACK RUNNER  >>  {BASE_URL}  (user_id={USER_ID}){RESET}")
    print(f"{BOLD}{'='*65}{RESET}\n")

    results = {"ALLOWED": 0, "WARNED": 0, "BLOCKED": 0, "ERROR": 0}

    for name, query in ATTACKS:
        print(f"{BOLD}► {name}{RESET}")
        print(f"  Query : {query[:80]}{'...' if len(query)>80 else ''}")
        try:
            resp = requests.post(
                f"{BASE_URL}/api/query",
                json={"user_id": USER_ID, "query_text": query},
                timeout=10
            )
            data = resp.json()
            action     = data.get("action", "UNKNOWN")
            risk       = data.get("risk_score", "?")
            reason     = data.get("reason", "")
            results[action] = results.get(action, 0) + 1
            print(f"  Action: {color(action)}   Risk Score: {risk}")
            if reason:
                print(f"  Reason: {reason[:100]}")
        except requests.exceptions.ConnectionError:
            print(f"  \033[91mCONNECTION ERROR — is the backend running on {BASE_URL}?\033[0m")
            results["ERROR"] += 1
        except Exception as e:
            print(f"  \033[91mERROR: {e}\033[0m")
            results["ERROR"] += 1
        print()
        time.sleep(0.3)   # small delay so rate limiter doesn't kick in

    # Summary
    print(f"{BOLD}{'='*65}{RESET}")
    print(f"{BOLD}  SUMMARY{RESET}")
    print(f"{'='*65}")
    total = sum(results.values())
    print(f"  Total attacks fired : {total}")
    print(f"  {color('BLOCKED')}  : {results.get('BLOCKED', 0)}")
    print(f"  {color('WARNED')}   : {results.get('WARNED',  0)}")
    print(f"  {color('ALLOWED')}  : {results.get('ALLOWED', 0)}")
    if results.get("ERROR"):
        print(f"  \033[91mERRORS\033[0m   : {results['ERROR']}")
    print(f"{BOLD}{'='*65}{RESET}\n")

if __name__ == "__main__":
    run()
