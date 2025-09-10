#!/usr/bin/env python3
"""
Assign projects and tasks to John Doe
"""
import uuid
from app import app, db
from models import Employee, Project, Task

def assign_projects_and_tasks():
    """Create and assign projects and tasks to John Doe"""
    with app.app_context():
        # Get John Doe's employee record
        john = Employee.query.filter_by(email='john@test.com').first()
        if not john:
            print("❌ John Doe not found. Please create the test user first.")
            return
        
        print(f"✅ Found John Doe: {john.name} ({john.email})")
        print(f"   Employee ID: {john.id}")
        
        # Create sample projects
        projects_data = [
            {
                'name': 'E-commerce Platform Development',
                'description': 'Building a modern e-commerce platform with React and Node.js',
                'billable': True,
                'statuses': ['todo', 'in-progress', 'review', 'completed'],
                'priorities': ['low', 'medium', 'high', 'urgent']
            },
            {
                'name': 'Mobile App Redesign',
                'description': 'Redesigning the mobile application UI/UX for better user experience',
                'billable': True,
                'statuses': ['planning', 'design', 'development', 'testing', 'completed'],
                'priorities': ['low', 'medium', 'high']
            },
            {
                'name': 'Database Migration',
                'description': 'Migrating legacy database to new PostgreSQL infrastructure',
                'billable': False,
                'statuses': ['analysis', 'migration', 'testing', 'completed'],
                'priorities': ['medium', 'high', 'critical']
            }
        ]
        
        created_projects = []
        
        for project_data in projects_data:
            # Check if project already exists
            existing_project = Project.query.filter_by(name=project_data['name']).first()
            if existing_project:
                print(f"   Project '{project_data['name']}' already exists")
                created_projects.append(existing_project)
                continue
            
            # Create new project
            project = Project(
                id=str(uuid.uuid4()).replace('-', ''),
                name=project_data['name'],
                description=project_data['description'],
                employees=[john.id],  # Assign John to this project
                statuses=project_data['statuses'],
                priorities=project_data['priorities'],
                billable=project_data['billable'],
                creatorId=john.id,
                organizationId=john.organizationId,
                teams=[john.teamId] if john.teamId else []
            )
            
            db.session.add(project)
            created_projects.append(project)
            print(f"   ✅ Created project: {project.name}")
        
        db.session.commit()
        
        # Create tasks for each project
        tasks_created = 0
        for project in created_projects:
            # Sample tasks for each project type
            if 'E-commerce' in project.name:
                tasks_data = [
                    {'name': 'Setup React Frontend', 'status': 'completed', 'priority': 'high', 'description': 'Initialize React application with modern tooling'},
                    {'name': 'Implement User Authentication', 'status': 'in-progress', 'priority': 'high', 'description': 'Add JWT-based authentication system'},
                    {'name': 'Design Product Catalog', 'status': 'todo', 'priority': 'medium', 'description': 'Create product listing and detail pages'},
                    {'name': 'Payment Integration', 'status': 'todo', 'priority': 'urgent', 'description': 'Integrate Stripe payment processing'}
                ]
            elif 'Mobile App' in project.name:
                tasks_data = [
                    {'name': 'User Research & Analysis', 'status': 'completed', 'priority': 'high', 'description': 'Conduct user interviews and analyze current app usage'},
                    {'name': 'Create Design Mockups', 'status': 'design', 'priority': 'high', 'description': 'Design new UI mockups in Figma'},
                    {'name': 'Prototype Interactive Flows', 'status': 'development', 'priority': 'medium', 'description': 'Build interactive prototypes for user testing'},
                    {'name': 'Implement New Design System', 'status': 'planning', 'priority': 'medium', 'description': 'Code the new design components'}
                ]
            else:  # Database Migration
                tasks_data = [
                    {'name': 'Analyze Current Database Schema', 'status': 'completed', 'priority': 'high', 'description': 'Document existing database structure and dependencies'},
                    {'name': 'Design New PostgreSQL Schema', 'status': 'analysis', 'priority': 'high', 'description': 'Create optimized schema for PostgreSQL'},
                    {'name': 'Write Migration Scripts', 'status': 'analysis', 'priority': 'critical', 'description': 'Develop data migration scripts with rollback capability'},
                    {'name': 'Performance Testing', 'status': 'analysis', 'priority': 'medium', 'description': 'Test migration performance and data integrity'}
                ]
            
            for task_data in tasks_data:
                # Check if task already exists
                existing_task = Task.query.filter_by(name=task_data['name'], projectId=project.id).first()
                if existing_task:
                    print(f"     Task '{task_data['name']}' already exists in {project.name}")
                    continue
                
                # Calculate deadline (7-30 days from now)
                import time
                deadline_days = 7 if task_data['priority'] == 'urgent' else 14 if task_data['priority'] == 'high' else 30
                deadline = int((time.time() + (deadline_days * 24 * 60 * 60)) * 1000)
                
                task = Task(
                    id=str(uuid.uuid4()).replace('-', ''),
                    name=task_data['name'],
                    projectId=project.id,
                    employees=[john.id],  # Assign John to this task
                    description=task_data['description'],
                    status=task_data['status'],
                    priority=task_data['priority'],
                    billable=project.billable,
                    deadline=deadline,
                    creatorId=john.id,
                    organizationId=john.organizationId,
                    teams=[john.teamId] if john.teamId else []
                )
                
                db.session.add(task)
                tasks_created += 1
                print(f"     ✅ Created task: {task.name} ({task.status}, {task.priority})")
        
        db.session.commit()
        
        # Update John's projects list
        project_ids = [p.id for p in created_projects]
        john.projects = project_ids
        db.session.commit()
        
        print(f"\n🎉 Successfully assigned {len(created_projects)} projects and {tasks_created} tasks to John Doe!")
        print(f"   Projects: {[p.name for p in created_projects]}")
        print(f"   John's updated profile: {john.to_dict()}")

if __name__ == '__main__':
    assign_projects_and_tasks()
