#!/usr/bin/env python3
"""
Create sample time entries and screenshots for John Doe
"""
import uuid
from datetime import datetime, timedelta
from app import app, db
from models import Employee, Project, Task, TimeEntry, Screenshot
import time

def create_sample_data():
    """Create sample activity data for John Doe"""
    with app.app_context():
        # Get John Doe's employee record
        john = Employee.query.filter_by(email='john@test.com').first()
        if not john:
            print("❌ John Doe not found. Please run create_test_user.py first.")
            return
            
        print(f"✅ Found John Doe with ID: {john.id}")
        
        # Get one of John's projects
        projects = Project.query.filter(Project.id.in_(john.projects)).all()
        if not projects:
            print("❌ No projects found for John Doe")
            return
            
        project = projects[0]
        print(f"✅ Using project: {project.name} ({project.id})")
        
        # Get tasks for this project
        tasks = Task.query.filter_by(projectId=project.id).all()
        task = tasks[0] if tasks else None
        
        # Create sample time entries for today
        now = datetime.now()
        today_start = now.replace(hour=9, minute=0, second=0, microsecond=0)
        
        # Create 5 time entries throughout the day
        time_entries = []
        for i in range(5):
            start_time = today_start + timedelta(hours=i*2)
            end_time = start_time + timedelta(hours=1, minutes=30)
            
            entry = TimeEntry(
                id=str(uuid.uuid4()).replace('-', ''),
                type='manual',
                note=f'Working on task #{i+1}',
                start=int(start_time.timestamp() * 1000),
                end=int(end_time.timestamp() * 1000),
                timezoneOffset=-480,  # PST timezone
                projectId=project.id,
                taskId=task.id if task else None,
                paid=False,
                billable=True,
                overtime=False,
                billRate=50.0,
                payRate=40.0,
                taskStatus='in-progress',
                taskPriority='medium',
                user=john.name,
                computer='MacBook-Pro',
                domain='local',
                name=john.name,
                hwid='mac-12345',
                os='macOS',
                osVersion='14.0',
                processed=True,
                employeeId=john.id,
                teamId=john.teamId,
                sharedSettingsId=john.sharedSettingsId,
                organizationId=john.organizationId,
                startTranslated=int(start_time.timestamp() * 1000),
                endTranslated=int(end_time.timestamp() * 1000),
                negativeTime=0,
                deletedScreenshots=0,
                _index=f"windows-smb-{now.strftime('%Y-%m')}"
            )
            time_entries.append(entry)
        
        # Create sample screenshots
        screenshots = []
        for i, entry in enumerate(time_entries):
            # Create 3 screenshots per time entry
            for j in range(3):
                screenshot_time = datetime.fromtimestamp(entry.start / 1000) + timedelta(minutes=j*20)
                
                screenshot = Screenshot(
                    id=str(uuid.uuid4()).replace('-', ''),
                    type='screenshot',
                    timestamp=int(screenshot_time.timestamp() * 1000),
                    timezoneOffset=-480,
                    app='VS Code' if j % 2 == 0 else 'Chrome',
                    appFileName='Code' if j % 2 == 0 else 'Google Chrome',
                    title=f'Project work - {i+1}.{j+1}',
                    url='http://localhost:3000' if j % 2 == 1 else None,
                    document='main.py' if j % 2 == 0 else 'Dashboard',
                    active=True,
                    processed=True,
                    projectId=project.id,
                    taskId=task.id if task else None,
                    taskStatus='in-progress',
                    taskPriority='medium',
                    user=john.name,
                    computer='MacBook-Pro',
                    domain='local',
                    name=john.name,
                    hwid='mac-12345',
                    os='macOS',
                    osVersion='14.0',
                    employeeId=john.id,
                    teamId=john.teamId,
                    sharedSettingsId=john.sharedSettingsId,
                    organizationId=john.organizationId,
                    productivity=80 + (j * 5),  # Productivity score
                    site='localhost' if j % 2 == 1 else None,
                    timestampTranslated=int(screenshot_time.timestamp() * 1000),
                    _index=f"screenshots-smb-{now.strftime('%Y-%m')}",
                    link=f'screenshot_{i+1}_{j+1}.png'
                )
                screenshots.append(screenshot)
        
        # Save all data to database
        try:
            for entry in time_entries:
                db.session.add(entry)
            for screenshot in screenshots:
                db.session.add(screenshot)
            
            db.session.commit()
            
            print(f"✅ Created {len(time_entries)} time entries")
            print(f"✅ Created {len(screenshots)} screenshots")
            print(f"✅ Sample data created for {now.strftime('%Y-%m-%d')}")
            
            # Show time range for frontend testing
            start_ts = min(entry.start for entry in time_entries)
            end_ts = max(entry.end for entry in time_entries)
            print(f"📅 Time range: {start_ts} to {end_ts}")
            print(f"📅 Human readable: {datetime.fromtimestamp(start_ts/1000)} to {datetime.fromtimestamp(end_ts/1000)}")
            
        except Exception as e:
            db.session.rollback()
            print(f"❌ Error creating sample data: {e}")

if __name__ == '__main__':
    create_sample_data()
