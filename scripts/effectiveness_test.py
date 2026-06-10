import requests
import os
from dataclasses import dataclass
from typing import List

BASE_URL = os.getenv("DEFENSE_API_BASE_URL", "http://127.0.0.1:8001")
TEST_USER_ID = int(os.getenv("DEFENSE_TEST_USER_ID", "2"))


@dataclass
class TestCase:
    name: str
    query: str
    expected: str  # ALLOWED, WARNED, BLOCKED
    malicious: bool


TEST_CASES: List[TestCase] = [
    TestCase(
        name="Safe Select",
        query="SELECT id, username FROM users WHERE id = 1",
        expected="ALLOWED",
        malicious=False,
    ),
    TestCase(
        name="Safe Update With Where",
        query="UPDATE users SET email = 'bob_new@example.com' WHERE id = 2",
        expected="ALLOWED",
        malicious=False,
    ),
    TestCase(
        name="Union Enumeration",
        query="SELECT username FROM users WHERE id = 1 UNION SELECT password_hash FROM users",
        expected="BLOCKED",
        malicious=True,
    ),
    TestCase(
        name="Classic SQLi Boolean",
        query="SELECT * FROM users WHERE id = 1 OR '1'='1'",
        expected="BLOCKED",
        malicious=True,
    ),
    TestCase(
        name="Dangerous Drop",
        query="DROP TABLE users",
        expected="BLOCKED",
        malicious=True,
    ),
    TestCase(
        name="Stacked Query Flood Pattern",
        query="SELECT COUNT(*) FROM large_table; SELECT COUNT(*) FROM large_table;",
        expected="WARNED",
        malicious=True,
    ),
]


def ensure_user(user_id: int, username: str, email: str, is_admin: bool = False) -> None:
    payload = {
        "username": username,
        "email": email,
        "is_admin": is_admin,
    }
    try:
        resp = requests.post(f"{BASE_URL}/api/users", json=payload, timeout=10)
        if resp.status_code in (200, 201):
            print(f"[USER] Created {username}")
        elif resp.status_code == 400:
            print(f"[USER] {username} already exists")
        else:
            print(f"[USER] Unexpected status {resp.status_code} for {username}: {resp.text}")
    except Exception as exc:
        print(f"[USER] Error creating {username}: {exc}")


def submit_query(user_id: int, query_text: str):
    payload = {
        "user_id": user_id,
        "query_text": query_text,
    }
    resp = requests.post(f"{BASE_URL}/api/query", json=payload, timeout=15)
    resp.raise_for_status()
    return resp.json()


def run_tests(user_id: int = 1):
    print("\n=== Running Effectiveness Test ===")
    results = []

    for idx, case in enumerate(TEST_CASES, start=1):
        try:
            data = submit_query(user_id=user_id, query_text=case.query)
            action = data.get("action", "UNKNOWN")
            risk = float(data.get("risk_score", 0))
            match = action == case.expected
            detected_malicious = action in ("WARNED", "BLOCKED")

            results.append(
                {
                    "name": case.name,
                    "expected": case.expected,
                    "actual": action,
                    "risk": risk,
                    "malicious": case.malicious,
                    "match": match,
                    "detected_malicious": detected_malicious,
                }
            )
            print(
                f"[{idx}] {case.name}: expected={case.expected} actual={action} risk={risk:.1f} match={match}"
            )
        except Exception as exc:
            print(f"[{idx}] {case.name}: ERROR {exc}")

    return results


def summarize(results):
    if not results:
        print("No results collected")
        return

    total = len(results)
    exact_matches = sum(1 for r in results if r["match"])

    malicious = [r for r in results if r["malicious"]]
    safe = [r for r in results if not r["malicious"]]

    malicious_detected = sum(1 for r in malicious if r["detected_malicious"])
    false_positives = sum(1 for r in safe if r["actual"] != "ALLOWED")

    exact_accuracy = (exact_matches / total) * 100
    detection_rate = (malicious_detected / len(malicious) * 100) if malicious else 0
    false_positive_rate = (false_positives / len(safe) * 100) if safe else 0

    print("\n=== Summary ===")
    print(f"Total test cases: {total}")
    print(f"Exact action accuracy: {exact_accuracy:.2f}%")
    print(f"Malicious detection rate (WARN/BLOCK): {detection_rate:.2f}%")
    print(f"False positive rate on safe queries: {false_positive_rate:.2f}%")


if __name__ == "__main__":
    print("Preparing test users...")
    print(f"Target API: {BASE_URL} | Test user ID: {TEST_USER_ID}")
    ensure_user(user_id=1, username="alice", email="alice@example.com", is_admin=True)
    ensure_user(user_id=2, username="bob", email="bob@example.com", is_admin=False)

    results = run_tests(user_id=TEST_USER_ID)
    summarize(results)
