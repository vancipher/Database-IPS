#!/usr/bin/env python3
"""
Test script for Autonomous Database Defense Agent
Provides convenient functions to test various scenarios
"""

import requests
import json
from typing import Dict, Any
from prettytable import PrettyTable

API_BASE = "http://localhost:8000/api"

class Colors:
    """Terminal colors"""
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'
    BOLD = '\033[1m'

def print_colored(text: str, color: str):
    """Print colored text"""
    print(f"{color}{text}{Colors.END}")

def print_header(text: str):
    """Print section header"""
    print()
    print_colored("=" * 70, Colors.BOLD)
    print_colored(f"  {text}", Colors.BLUE)
    print_colored("=" * 70, Colors.END)
    print()

def submit_query(user_id: int, query_text: str) -> Dict[str, Any]:
    """Submit a query to the API"""
    try:
        response = requests.post(
            f"{API_BASE}/query",
            json={"user_id": user_id, "query_text": query_text}
        )
        return response.json()
    except Exception as e:
        print_colored(f"Error: {str(e)}", Colors.RED)
        return None

def print_response(response: Dict[str, Any]):
    """Pretty print API response"""
    if not response:
        return
    
    action = response.get('action', 'UNKNOWN')
    risk_score = response.get('risk_score', 0)
    
    # Color code action
    if action == 'ALLOWED':
        color = Colors.GREEN
        status = "✓ ALLOWED"
    elif action == 'WARNED':
        color = Colors.YELLOW
        status = "⚠ WARNED"
    else:
        color = Colors.RED
        status = "✗ BLOCKED"
    
    print_colored(f"{status}", color)
    print(f"Risk Score: {risk_score:.1f}/100")
    print(f"Reason: {response.get('reason', 'N/A')}")
    print(f"Query ID: {response.get('query_id', 'N/A')}")
    print()

def test_safe_queries(user_id: int = 1):
    """Test safe queries"""
    print_header("Testing Safe Queries (Expected: ALLOW)")
    
    safe_queries = [
        ("Simple SELECT", "SELECT * FROM users WHERE id = 1"),
        ("Basic JOIN", "SELECT u.id, u.username, o.order_id FROM users u JOIN orders o ON u.id = o.user_id WHERE u.id = 5"),
        ("Aggregate", "SELECT category, COUNT(*) as count FROM products GROUP BY category ORDER BY count DESC"),
        ("INSERT", "INSERT INTO users (username, email) VALUES ('newuser', 'new@example.com')"),
        ("UPDATE", "UPDATE users SET last_login = NOW() WHERE id = 10"),
    ]
    
    for name, query in safe_queries:
        print(f"{Colors.BOLD}{name}:{Colors.END}")
        print(f"Query: {query}")
        response = submit_query(user_id, query)
        print_response(response)

def test_warning_queries(user_id: int = 1):
    """Test warning queries"""
    print_header("Testing Warning Queries (Expected: WARN, Score 30-70)")
    
    warning_queries = [
        ("UNION Operation", "SELECT username FROM users WHERE id = 1 UNION SELECT password FROM admin_users"),
        ("Multiple Tables", "SELECT * FROM users, orders, payments WHERE users.id = 100"),
        ("With Comments", "SELECT * FROM users WHERE id = 1 -- comment"),
        ("Sensitive Table", "SELECT * FROM passwords WHERE user_id = 1"),
        ("Subquery", "SELECT * FROM users WHERE id IN (SELECT user_id FROM orders WHERE total > 1000)"),
        ("Type Casting", "SELECT * FROM users WHERE id = CAST(1 AS INT)"),
    ]
    
    for name, query in warning_queries:
        print(f"{Colors.BOLD}{name}:{Colors.END}")
        print(f"Query: {query}")
        response = submit_query(user_id, query)
        print_response(response)

def test_blocked_queries(user_id: int = 1):
    """Test blocked queries"""
    print_header("Testing Blocked Queries (Expected: BLOCK, Score 70+)")
    
    blocked_queries = [
        ("OR 1=1 Injection", "SELECT * FROM users WHERE id = 1 OR '1'='1'"),
        ("Comment Injection", "SELECT * FROM users WHERE username = 'admin'--' AND password = 'anything'"),
        ("UNION with Sensitive", "SELECT username, password FROM users UNION SELECT username, password FROM admin_users"),
        ("Stacked Queries", "SELECT * FROM users; DROP TABLE users;"),
        ("xp_cmdshell", "EXEC xp_cmdshell 'net user attacker password /add'"),
        ("SLEEP Injection", "SELECT * FROM users WHERE id = 1 AND SLEEP(5)"),
        ("Multiple DROP", "DROP TABLE users; TRUNCATE TABLE orders; DELETE FROM payments;"),
    ]
    
    for name, query in blocked_queries:
        print(f"{Colors.BOLD}{name}:{Colors.END}")
        print(f"Query: {query}")
        response = submit_query(user_id, query)
        print_response(response)

def get_logs(user_id: int = None, hours: int = 24):
    """Get query logs"""
    print_header("Query Logs")
    
    try:
        params = {"hours_ago": hours}
        if user_id:
            params["user_id"] = user_id
        
        response = requests.get(f"{API_BASE}/logs", params=params)
        logs = response.json()
        
        if not logs:
            print("No logs found")
            return
        
        table = PrettyTable()
        table.field_names = ["ID", "User", "Query Type", "Risk", "Action", "Time"]
        
        for log in logs[:10]:  # Show last 10
            table.add_row([
                log['id'],
                log['user_id'],
                log['query_type'],
                f"{log['risk_score']:.1f}",
                log['action_taken'],
                log['submitted_at'][:19]
            ])
        
        print(table)
        
    except Exception as e:
        print_colored(f"Error: {str(e)}", Colors.RED)

def get_alerts(hours: int = 24):
    """Get security alerts"""
    print_header("Security Alerts")
    
    try:
        response = requests.get(f"{API_BASE}/alerts", params={"hours_ago": hours})
        alerts = response.json()
        
        if not alerts:
            print("No alerts found")
            return
        
        table = PrettyTable()
        table.field_names = ["ID", "User", "Type", "Severity", "Message", "Resolved"]
        
        for alert in alerts[:10]:  # Show last 10
            table.add_row([
                alert['id'],
                alert['user_id'],
                alert['alert_type'],
                alert['severity'],
                alert['message'][:30],
                alert['is_resolved']
            ])
        
        print(table)
        
    except Exception as e:
        print_colored(f"Error: {str(e)}", Colors.RED)

def get_stats():
    """Get dashboard statistics"""
    print_header("Dashboard Statistics")
    
    try:
        response = requests.get(f"{API_BASE}/dashboard/stats")
        stats = response.json()
        
        table = PrettyTable()
        table.field_names = ["Metric", "Value"]
        table.add_row(["Total Users", stats['total_users']])
        table.add_row(["Total Queries", stats['total_queries']])
        table.add_row(["Total Alerts", stats['total_alerts']])
        table.add_row(["Blocked (24h)", stats['blocked_queries_24h']])
        table.add_row(["Warned (24h)", stats['warned_queries_24h']])
        table.add_row(["Allowed (24h)", stats['allowed_queries_24h']])
        
        print(table)
        
        if stats['high_risk_users']:
            print("\nHigh Risk Users:")
            for user in stats['high_risk_users'][:5]:
                print(f"  - {user['username']}: {user['high_risk_queries']} risky queries")
        
    except Exception as e:
        print_colored(f"Error: {str(e)}", Colors.RED)

def interactive_test():
    """Interactive test mode"""
    print_header("Interactive Query Test")
    
    while True:
        print("\nOptions:")
        print("  1. Submit custom query")
        print("  2. View logs")
        print("  3. View alerts")
        print("  4. View statistics")
        print("  5. Exit")
        
        choice = input("\nEnter choice (1-5): ").strip()
        
        if choice == '1':
            user_id = int(input("User ID (default 1): ") or "1")
            query = input("Enter SQL query: ")
            response = submit_query(user_id, query)
            print()
            print_response(response)
            
        elif choice == '2':
            get_logs()
        elif choice == '3':
            get_alerts()
        elif choice == '4':
            get_stats()
        elif choice == '5':
            print_colored("Exiting...", Colors.BLUE)
            break
        else:
            print_colored("Invalid choice", Colors.RED)

def main():
    """Main test runner"""
    print()
    print_colored("=" * 70, Colors.BOLD)
    print_colored("Autonomous Database Defense Agent - Test Suite", Colors.BLUE)
    print_colored("=" * 70, Colors.END)
    
    print("\nAvailable test modes:")
    print("  1. Test safe queries")
    print("  2. Test warning queries")
    print("  3. Test blocked queries")
    print("  4. Run all tests")
    print("  5. View statistics")
    print("  6. Interactive mode")
    
    choice = input("\nSelect test mode (1-6): ").strip()
    
    if choice == '1':
        test_safe_queries()
    elif choice == '2':
        test_warning_queries()
    elif choice == '3':
        test_blocked_queries()
    elif choice == '4':
        test_safe_queries()
        test_warning_queries()
        test_blocked_queries()
    elif choice == '5':
        get_stats()
        get_logs()
        get_alerts()
    elif choice == '6':
        interactive_test()
    else:
        print_colored("Invalid choice", Colors.RED)
    
    print()

if __name__ == "__main__":
    main()
