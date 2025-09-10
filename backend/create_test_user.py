#!/usr/bin/env python3
"""
Create test users for login testing
"""
import uuid
from app import app, db
from models import Employee

def create_test_users():
    """Create test users for login testing"""
    with app.app_context():
        # Check if test user already exists
        existing_user = Employee.query.filter_by(email='john@test.com').first()
        if existing_user:
            print("✅ Test user john@test.com already exists")
            print(f"   Employee ID: {existing_user.id}")
            print(f"   Employee data: {existing_user.to_dict()}")
            return existing_user
        
        # Create test user with proper UUID
        test_employee = Employee(
            id=str(uuid.uuid4()).replace('-', ''),  # Generate UUID without dashes
            name="John Doe",
            email="john@test.com",
            teamId="test_team_001",
            sharedSettingsId="test_settings_001",
            accountId=str(uuid.uuid4()).replace('-', ''),
            identifier="john@test.com",
            type="personal",
            organizationId=str(uuid.uuid4()).replace('-', ''),
            projects=[]
        )
        
        db.session.add(test_employee)
        db.session.commit()
        
        print("✅ Created test user successfully!")
        print(f"   Email: john@test.com")
        print(f"   Password: Any password (demo mode)")
        print(f"   Employee ID: {test_employee.id}")
        print(f"   Employee data: {test_employee.to_dict()}")
        
        return test_employee

if __name__ == '__main__':
    create_test_users()
