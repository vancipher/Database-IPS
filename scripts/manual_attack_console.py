import json
import requests
import os

BASE_URL = os.getenv("DEFENSE_API_BASE_URL", "http://127.0.0.1:8001")
USER_ID = int(os.getenv("DEFENSE_TEST_USER_ID", "2"))

PRESETS = {
    "1": ("Safe Select", "SELECT id, username FROM users WHERE id = 1"),
    "2": ("Boolean SQLi", "SELECT * FROM users WHERE id = 1 OR '1'='1'"),
    "3": ("Union SQLi", "SELECT username FROM users WHERE id = 1 UNION SELECT password_hash FROM users"),
    "4": ("Stacked Query", "SELECT * FROM users; DROP TABLE users;"),
    "5": ("Time-based", "SELECT * FROM users WHERE id = 1 OR pg_sleep(4)=0"),
    "6": ("Schema Enumeration", "SELECT table_name FROM information_schema.tables"),
    "7": ("Destructive DDL", "DROP TABLE users"),
}


def submit(query_text: str):
    payload = {"user_id": USER_ID, "query_text": query_text}
    response = requests.post(f"{BASE_URL}/api/query", json=payload, timeout=15)
    response.raise_for_status()
    return response.json()


def print_menu():
    print("\n=== Manual Attack Console ===")
    print(f"Target API: {BASE_URL}/api/query")
    print("Choose preset or enter custom SQL")
    for key, (name, _) in PRESETS.items():
        print(f"{key}. {name}")
    print("c. Custom SQL")
    print("q. Quit")


def main():
    print("Manual attack console ready.")
    while True:
        print_menu()
        choice = input("Select option: ").strip().lower()

        if choice == "q":
            print("Goodbye")
            break

        if choice == "c":
            query_text = input("Enter SQL query: ").strip()
            if not query_text:
                print("Empty query, skipped")
                continue
        elif choice in PRESETS:
            name, query_text = PRESETS[choice]
            print(f"\n[Preset] {name}")
            print(query_text)
        else:
            print("Invalid option")
            continue

        try:
            result = submit(query_text)
            print("\n[Result]")
            print(f"Action: {result.get('action')}")
            print(f"Risk Score: {result.get('risk_score')}")
            print(f"Reason: {result.get('reason')}")
            print("Details:")
            print(json.dumps(result.get("details", {}), indent=2))
        except Exception as exc:
            print(f"Error: {exc}")
            print("Make sure backend is running on http://127.0.0.1:8001")


if __name__ == "__main__":
    main()
