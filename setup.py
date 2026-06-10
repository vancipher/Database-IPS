#!/usr/bin/env python3
"""
Setup and initialization script for Autonomous Database Defense Agent
Automates environment setup, database initialization, and user creation
"""

import os
import sys
import subprocess
import json
from pathlib import Path

# Colors for terminal output
COLORS = {
    'reset': '\033[0m',
    'bold': '\033[1m',
    'green': '\033[92m',
    'red': '\033[91m',
    'yellow': '\033[93m',
    'blue': '\033[94m',
}

def print_header(text):
    """Print section header"""
    print()
    print(f"{COLORS['bold']}{COLORS['blue']}{'=' * 70}{COLORS['reset']}")
    print(f"{COLORS['bold']}{COLORS['blue']}  {text}{COLORS['reset']}")
    print(f"{COLORS['bold']}{COLORS['blue']}{'=' * 70}{COLORS['reset']}")
    print()

def print_success(text):
    """Print success message"""
    print(f"{COLORS['green']}✓ {text}{COLORS['reset']}")

def print_error(text):
    """Print error message"""
    print(f"{COLORS['red']}✗ {text}{COLORS['reset']}")

def print_info(text):
    """Print info message"""
    print(f"{COLORS['blue']}ℹ {text}{COLORS['reset']}")

def print_warning(text):
    """Print warning message"""
    print(f"{COLORS['yellow']}⚠ {text}{COLORS['reset']}")

def run_command(cmd, description=""):
    """Run shell command and return success status"""
    if description:
        print_info(f"{description}...")
    try:
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
        if result.returncode == 0:
            if description:
                print_success(description)
            return True, result.stdout
        else:
            if description:
                print_error(description)
            return False, result.stderr
    except Exception as e:
        if description:
            print_error(description)
        return False, str(e)

def check_python_version():
    """Check if Python version is 3.8 or higher"""
    print_header("Checking Python Version")
    
    version = sys.version_info
    print(f"Python version: {version.major}.{version.minor}.{version.micro}")
    
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print_error("Python 3.8 or higher required")
        return False
    
    print_success("Python version check passed")
    return True

def create_virtual_environment():
    """Create Python virtual environment"""
    print_header("Setting Up Virtual Environment")
    
    venv_path = "venv"
    
    if os.path.exists(venv_path):
        print_warning("Virtual environment already exists")
        return True
    
    success, output = run_command(
        f"python -m venv {venv_path}",
        "Creating virtual environment"
    )
    
    if not success:
        print_error(f"Failed to create virtual environment: {output}")
        return False
    
    return True

def install_dependencies():
    """Install Python dependencies"""
    print_header("Installing Dependencies")
    
    # Determine pip command based on OS
    venv_pip = ".\\venv\\Scripts\\pip" if sys.platform == "win32" else "./venv/bin/pip"
    
    success, output = run_command(
        f"{venv_pip} install -r requirements.txt",
        "Installing Python packages"
    )
    
    if not success:
        print_error(f"Failed to install dependencies: {output}")
        return False
    
    return True

def create_env_file():
    """Create .env file from .env.example"""
    print_header("Configuration Setup")
    
    env_file = Path(".env")
    env_example = Path(".env.example")
    
    if env_file.exists():
        print_warning(".env file already exists")
        return True
    
    if not env_example.exists():
        print_error(".env.example not found")
        return False
    
    # Copy .env.example to .env
    with open(env_example, 'r') as f:
        content = f.read()
    
    with open(env_file, 'w') as f:
        f.write(content)
    
    print_success(".env file created from template")
    print_warning("Please edit .env with your database configuration")
    
    return True

def init_database():
    """Initialize database"""
    print_header("Initializing Database")
    
    print_info("Creating database tables...")
    
    success, output = run_command(
        'python -c "from database import init_db; init_db()"',
        "Database initialization"
    )
    
    if not success:
        print_error(f"Failed to initialize database: {output}")
        print_warning("Make sure PostgreSQL is running and .env is configured")
        return False
    
    return True

def create_test_users():
    """Create test users"""
    print_header("Creating Test Users")
    
    script = """
from database import SessionLocal
from models import User

db = SessionLocal()

users_to_create = [
    ('alice', 'alice@example.com', True),
    ('bob', 'bob@example.com', False),
    ('charlie', 'charlie@example.com', False),
]

count = 0
for username, email, is_admin in users_to_create:
    existing = db.query(User).filter(User.username == username).first()
    if not existing:
        user = User(username=username, email=email, is_admin=is_admin)
        db.add(user)
        count += 1

db.commit()
print(f"Created {count} test users")
"""
    
    success, output = run_command(
        f'python -c "{script}"',
        "Creating test users"
    )
    
    if success:
        print_success("Test users created")
        return True
    else:
        print_warning(f"Could not create test users: {output}")
        return False

def create_logs_directory():
    """Create logs directory"""
    print_header("Setting Up Log Directory")
    
    logs_dir = Path("logs")
    logs_dir.mkdir(exist_ok=True)
    
    print_success("Logs directory ready")
    return True

def print_next_steps():
    """Print next steps to user"""
    print_header("Setup Complete! 🎉")
    
    print("Next steps:")
    print()
    print("1. Activate virtual environment:")
    if sys.platform == "win32":
        print(f"   {COLORS['bold']}.\\venv\\Scripts\\activate{COLORS['reset']}")
    else:
        print(f"   {COLORS['bold']}source venv/bin/activate{COLORS['reset']}")
    
    print()
    print("2. Review and edit .env file if needed:")
    print(f"   {COLORS['bold']}nano .env{COLORS['reset']}")
    
    print()
    print("3. Make sure PostgreSQL is running and database exists")
    
    print()
    print("4. Start the server:")
    print(f"   {COLORS['bold']}python main.py{COLORS['reset']}")
    
    print()
    print("5. Open dashboard in browser:")
    print(f"   {COLORS['bold']}http://localhost:8000{COLORS['reset']}")
    
    print()
    print("6. Run tests:")
    print(f"   {COLORS['bold']}python test_api.py{COLORS['reset']}")
    
    print()
    print(f"{COLORS['green']}Happy defending! 🛡️{COLORS['reset']}")
    print()

def main():
    """Main setup routine"""
    print()
    print(f"{COLORS['bold']}{COLORS['blue']}")
    print("╔════════════════════════════════════════════════════════════════════╗")
    print("║  Autonomous Database Defense Agent - Setup Wizard                  ║")
    print("╚════════════════════════════════════════════════════════════════════╝")
    print(f"{COLORS['reset']}")
    
    steps = [
        ("Python Version Check", check_python_version),
        ("Virtual Environment", create_virtual_environment),
        ("Install Dependencies", install_dependencies),
        ("Configuration Files", create_env_file),
        ("Create Log Directory", create_logs_directory),
        ("Database Initialization", init_database),
        ("Create Test Users", create_test_users),
    ]
    
    completed = 0
    failed = 0
    
    for step_name, step_func in steps:
        try:
            if step_func():
                completed += 1
            else:
                failed += 1
        except Exception as e:
            print_error(f"Unexpected error in {step_name}: {str(e)}")
            failed += 1
    
    print()
    print(f"{COLORS['bold']}Setup Summary:{COLORS['reset']}")
    print(f"  Completed: {COLORS['green']}{completed}{COLORS['reset']}")
    print(f"  Failed: {COLORS['red'] if failed > 0 else COLORS['green']}{failed}{COLORS['reset']}")
    
    if failed == 0:
        print()
        print_success("All setup steps completed!")
        print_next_steps()
    else:
        print()
        print_error("Setup encountered some issues. Please review the messages above.")
        print_info("You may need to manually complete some steps.")

if __name__ == "__main__":
    main()
