#!/usr/bin/env python3
"""
Email Setup Script for Time Tracker
This script helps you configure email settings to send actual emails.
"""

import os
import getpass

def setup_email():
    print("🔧 Time Tracker Email Setup")
    print("=" * 40)
    print("This will configure your email settings to send actual emails.")
    print("You'll need a Gmail account with App Password enabled.\n")
    
    # Get email credentials
    email = input("Enter your Gmail address: ").strip()
    print("\n📝 To get an App Password:")
    print("1. Go to https://myaccount.google.com/apppasswords")
    print("2. Generate a new App Password for 'Mail'")
    print("3. Use that 16-character password below\n")
    
    app_password = getpass.getpass("Enter your Gmail App Password: ").strip()
    
    sender_name = input("Enter sender name (default: Time Tracker): ").strip() or "Time Tracker"
    sender_email = input("Enter sender email (default: noreply@timetracker.com): ").strip() or "noreply@timetracker.com"
    
    # Create .env file
    env_content = f"""# Time Tracker Email Configuration
MAIL_USERNAME={email}
MAIL_PASSWORD={app_password}
MAIL_DEFAULT_SENDER={sender_email}
FRONTEND_URL=http://localhost:3000
SECRET_KEY=time-tracker-secret-key-{os.urandom(16).hex()}
"""
    
    with open('.env', 'w') as f:
        f.write(env_content)
    
    print("\n✅ Email configuration saved to .env file")
    print("🔄 Please restart the server to apply changes")
    print("\n📧 Test the email by creating a new employee:")
    print("curl -X POST http://localhost:5001/api/v1/employee \\")
    print("  -H 'Content-Type: application/json' \\")
    print("  -d '{\"name\": \"Test User\", \"email\": \"test@example.com\", \"teamId\": \"team-1\"}'")

if __name__ == "__main__":
    setup_email()
