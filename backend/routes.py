from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, create_access_token
from models import db, Employee, Project, Task, TimeEntry, Screenshot
import datetime
import uuid
import time
import json

api = Blueprint('api', __name__)

# Authentication endpoints
@api.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')  # In production, verify password hash
    
    employee = Employee.query.filter_by(email=email).first()
    if employee and not employee.deactivated:
        # For demo purposes, accept any password
        # In production, verify password: employee.password == hashed_password
        access_token = create_access_token(identity=employee.id)
        return jsonify({
            'access_token': access_token,
            'employee': employee.to_dict()
        })
    return jsonify({'message': 'Invalid credentials or employee not found'}), 401

@api.route('/auth/me', methods=['GET'])
@jwt_required()
def get_current_user():
    current_user_id = get_jwt_identity()
    employee = Employee.query.get(current_user_id)
    if employee:
        return jsonify(employee.to_dict())
    return jsonify({'message': 'User not found'}), 404

# Employee endpoints
@api.route('/employee', methods=['POST'])
def create_employee():
    data = request.get_json()
    new_employee = Employee(
        id=str(uuid.uuid4().hex),
        name=data.get('name'),
        email=data.get('email'),
        teamId=data.get('teamId'),
        sharedSettingsId=data.get('sharedSettingsId'),
        # These fields are in the example response but not the request, so I'll generate them.
        accountId=str(uuid.uuid4().hex),
        identifier=data.get('email'),
        type='personal',
        organizationId=str(uuid.uuid4().hex),
        projects=data.get('projects', [])
    )
    db.session.add(new_employee)
    db.session.commit()
    return jsonify(new_employee.to_dict()), 201

@api.route('/employee/<id>', methods=['GET'])
def get_employee(id):
    employee = Employee.query.get(id)
    if employee:
        return jsonify(employee.to_dict())
    return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404

@api.route('/employee', methods=['GET'])
def list_employees():
    employees = Employee.query.all()
    return jsonify([employee.to_dict() for employee in employees])

@api.route('/employee/<id>', methods=['PUT'])
def update_employee(id):
    employee = Employee.query.get(id)
    if not employee:
        return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404
    data = request.get_json()
    employee.name = data.get('name', employee.name)
    employee.email = data.get('email', employee.email)
    employee.teamId = data.get('teamId', employee.teamId)
    employee.sharedSettingsId = data.get('sharedSettingsId', employee.sharedSettingsId)
    employee.projects = data.get('projects', employee.projects)
    db.session.commit()
    return jsonify(employee.to_dict())

@api.route('/employee/deactivate/<id>', methods=['GET'])
def deactivate_employee(id):
    employee = Employee.query.get(id)
    if not employee:
        return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404
    if employee.deactivated:
        return jsonify({'message': 'Employee is already deactivated'}), 409
    employee.deactivated = datetime.datetime.utcnow()
    db.session.commit()
    return jsonify({'id': id, 'message': 'Employee deactivated successfully'})

# Project endpoints
@api.route('/project', methods=['POST'])
def create_project():
    data = request.get_json()
    new_project = Project(
        id=str(uuid.uuid4().hex),
        name=data.get('name'),
        description=data.get('description'),
        employees=data.get('employees'),
        statuses=data.get('statuses'),
        priorities=data.get('priorities'),
        billable=data.get('billable'),
        payroll=data.get('payroll'),
        creatorId=str(uuid.uuid4().hex),
        organizationId=str(uuid.uuid4().hex),
        teams=data.get('teams')
    )
    db.session.add(new_project)
    db.session.commit()
    return jsonify(new_project.to_dict()), 201

@api.route('/project/<id>', methods=['GET'])
def get_project(id):
    project = Project.query.get(id)
    if project:
        return jsonify(project.to_dict())
    return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404

@api.route('/project', methods=['GET'])
def list_projects():
    projects = Project.query.all()
    return jsonify([project.to_dict() for project in projects])

@api.route('/project/<id>', methods=['PUT'])
def update_project(id):
    project = Project.query.get(id)
    if not project:
        return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404
    data = request.get_json()
    project.name = data.get('name', project.name)
    project.description = data.get('description', project.description)
    project.employees = data.get('employees', project.employees)
    project.statuses = data.get('statuses', project.statuses)
    project.priorities = data.get('priorities', project.priorities)
    project.billable = data.get('billable', project.billable)
    project.payroll = data.get('payroll', project.payroll)
    project.archived = data.get('archived', project.archived)
    db.session.commit()
    return jsonify(project.to_dict())

@api.route('/project/<id>', methods=['DELETE'])
def delete_project(id):
    project = Project.query.get(id)
    if not project:
        return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404
    db.session.delete(project)
    db.session.commit()
    return jsonify(project.to_dict())

# Task endpoints
@api.route('/task', methods=['POST'])
def create_task():
    data = request.get_json()
    new_task = Task(
        id=str(uuid.uuid4().hex),
        name=data.get('name'),
        projectId=data.get('projectId'),
        employees=data.get('employees'),
        description=data.get('description'),
        status=data.get('status'),
        billable=data.get('billable'),
        payroll=data.get('payroll'),
        creatorId=str(uuid.uuid4().hex),
        organizationId=str(uuid.uuid4().hex),
        teams=data.get('teams')
    )
    db.session.add(new_task)
    db.session.commit()
    return jsonify(new_task.to_dict()), 201

@api.route('/task/<id>', methods=['GET'])
def get_task(id):
    task = Task.query.get(id)
    if task:
        return jsonify(task.to_dict())
    return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404

@api.route('/task/<id>', methods=['PUT'])
def update_task(id):
    task = Task.query.get(id)
    if not task:
        return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404
    data = request.get_json()
    task.name = data.get('name', task.name)
    task.employees = data.get('employees', task.employees)
    task.status = data.get('status', task.status)
    task.priority = data.get('priority', task.priority)
    task.billable = data.get('billable', task.billable)
    db.session.commit()
    return jsonify(task.to_dict())

@api.route('/task/<id>', methods=['DELETE'])
def delete_task(id):
    task = Task.query.get(id)
    if not task:
        return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404
    db.session.delete(task)
    db.session.commit()
    return jsonify(task.to_dict())

# Time tracking endpoints
@api.route('/analytics/window', methods=['POST'])
@jwt_required()
def create_time_entry():
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        
        print(f"Creating time entry for user: {current_user_id}")
        print(f"Data received: {data}")
        
        # Validate required fields
        if not data.get('start') or not data.get('end'):
            return jsonify({'message': 'Start and end times are required'}), 400
        
        if not data.get('projectId') or not data.get('taskId'):
            return jsonify({'message': 'Project and task are required'}), 400
        
        # Validate that the employee has access to this project
        project = Project.query.get(data.get('projectId'))
        if not project:
            return jsonify({'message': 'Project not found'}), 404
        
        if current_user_id not in project.employees:
            return jsonify({'message': 'You do not have access to this project'}), 403
        
        # Validate that the employee has access to this task
        task = Task.query.get(data.get('taskId'))
        if not task:
            return jsonify({'message': 'Task not found'}), 404
        
        if current_user_id not in task.employees:
            return jsonify({'message': 'You do not have access to this task'}), 403
        
        new_time_entry = TimeEntry(
            id=str(uuid.uuid4()),
            type=data.get('type', 'manual'),
            note=data.get('note', ''),
            start=data.get('start'),
            end=data.get('end'),
            timezoneOffset=data.get('timezoneOffset', 0),
            shiftId=data.get('shiftId', str(uuid.uuid4())),
            projectId=data.get('projectId'),
            taskId=data.get('taskId'),
            paid=False,
            billable=data.get('billable', True),
            overtime=False,
            billRate=data.get('billRate', 0),
            overtimeBillRate=data.get('overtimeBillRate', 0),
            payRate=data.get('payRate', 0),
            overtimePayRate=data.get('overtimePayRate', 0),
            taskStatus=data.get('taskStatus', 'in progress'),
            taskPriority=data.get('taskPriority', 'low'),
            user=data.get('user', ''),
            computer=data.get('computer', ''),
            domain=data.get('domain', ''),
            name=data.get('name', ''),
            hwid=data.get('hwid', ''),
            os=data.get('os', 'darwin'),
            osVersion=data.get('osVersion', ''),
            processed=False,
            employeeId=current_user_id,
            teamId=data.get('teamId', ''),
            sharedSettingsId=data.get('sharedSettingsId', ''),
            organizationId=data.get('organizationId', ''),
            startTranslated=data.get('start'),
            endTranslated=data.get('end'),
            negativeTime=0,
            deletedScreenshots=0,
            _index=f"windows-smb-{datetime.datetime.now().strftime('%Y-%m')}"
        )
        
        db.session.add(new_time_entry)
        db.session.commit()
        
        print(f"Time entry created successfully: {new_time_entry.id} for employee: {current_user_id}")
        return jsonify(new_time_entry.to_dict()), 201
        
    except Exception as e:
        print(f"Error creating time entry: {str(e)}")
        db.session.rollback()
        return jsonify({'message': f'Error creating time entry: {str(e)}'}), 500

@api.route('/analytics/screenshot', methods=['POST'])
@jwt_required()
def create_screenshot():
    data = request.get_json()
    current_user_id = get_jwt_identity()
    
    new_screenshot = Screenshot(
        id=str(uuid.uuid4()),
        type=data.get('type', 'screenshot'),
        timestamp=data.get('timestamp', int(time.time() * 1000)),
        timezoneOffset=data.get('timezoneOffset', 0),
        app=data.get('app', ''),
        appFileName=data.get('appFileName', ''),
        appFilePath=data.get('appFilePath', ''),
        title=data.get('title', ''),
        url=data.get('url', ''),
        document=data.get('document', ''),
        windowId=data.get('windowId', ''),
        shiftId=data.get('shiftId', ''),
        projectId=data.get('projectId', ''),
        taskId=data.get('taskId', ''),
        taskStatus=data.get('taskStatus', ''),
        taskPriority=data.get('taskPriority', ''),
        user=data.get('user', ''),
        computer=data.get('computer', ''),
        domain=data.get('domain', ''),
        name=data.get('name', ''),
        hwid=data.get('hwid', ''),
        os=data.get('os', 'darwin'),
        osVersion=data.get('osVersion', ''),
        active=data.get('active', True),
        processed=False,
        employeeId=current_user_id,
        teamId=data.get('teamId', ''),
        sharedSettingsId=data.get('sharedSettingsId', ''),
        organizationId=data.get('organizationId', ''),
        appId=data.get('appId', ''),
        appLabelId=data.get('appLabelId', ''),
        categoryId=data.get('categoryId', ''),
        categoryLabelId=data.get('categoryLabelId', ''),
        productivity=data.get('productivity', 0),
        site=data.get('site', ''),
        timestampTranslated=data.get('timestamp', int(time.time() * 1000)),
        _index=f"screenshots-smb-{datetime.datetime.now().strftime('%Y-%m')}",
        link=data.get('link', '')
    )
    
    db.session.add(new_screenshot)
    db.session.commit()
    return jsonify(new_screenshot.to_dict()), 201

# Get employee's projects and tasks
@api.route('/employee/<employee_id>/projects', methods=['GET'])
@jwt_required()
def get_employee_projects(employee_id):
    current_user_id = get_jwt_identity()
    if current_user_id != employee_id:
        return jsonify({'message': 'Unauthorized'}), 403
    
    employee = Employee.query.get(employee_id)
    if not employee:
        return jsonify({'message': 'Employee not found'}), 404
    
    # Get projects where employee is assigned
    projects = Project.query.filter(Project.employees.contains([employee_id])).all()
    
    result = []
    for project in projects:
        # Get tasks for this project where employee is assigned
        tasks = Task.query.filter_by(projectId=project.id).filter(Task.employees.contains([employee_id])).all()
        project_dict = project.to_dict()
        project_dict['tasks'] = [task.to_dict() for task in tasks]
        result.append(project_dict)
    
    return jsonify(result)

@api.route('/analytics/window', methods=['GET'])
@jwt_required()
def get_window():
    current_user_id = get_jwt_identity()
    start = request.args.get('start', type=int)
    end = request.args.get('end', type=int)
    
    # Filter by current employee
    query = TimeEntry.query.filter_by(employeeId=current_user_id)
    if start:
        query = query.filter(TimeEntry.start >= start)
    if end:
        query = query.filter(TimeEntry.end <= end)
    time_entries = query.all()
    
    print(f"Found {len(time_entries)} time entries for employee {current_user_id}")
    return jsonify([time_entry.to_dict() for time_entry in time_entries])

@api.route('/analytics/project-time', methods=['GET'])
@jwt_required()
def get_project_time():
    current_user_id = get_jwt_identity()
    start = request.args.get('start', type=int)
    end = request.args.get('end', type=int)
    
    # Filter by current employee
    query = db.session.query(TimeEntry.projectId, db.func.sum(TimeEntry.end - TimeEntry.start).label('time')).filter_by(employeeId=current_user_id).group_by(TimeEntry.projectId)
    if start:
        query = query.filter(TimeEntry.start >= start)
    if end:
        query = query.filter(TimeEntry.end <= end)
    project_times = query.all()
    return jsonify([{'id': pt[0], 'time': pt[1]} for pt in project_times])

@api.route('/analytics/screenshot', methods=['GET'])
@jwt_required()
def get_screenshot():
    current_user_id = get_jwt_identity()
    start = request.args.get('start', type=int)
    end = request.args.get('end', type=int)
    
    # Filter by current employee
    query = Screenshot.query.filter_by(employeeId=current_user_id)
    if start:
        query = query.filter(Screenshot.timestamp >= start)
    if end:
        query = query.filter(Screenshot.timestamp <= end)
    screenshots = query.all()
    
    print(f"Found {len(screenshots)} screenshots for employee {current_user_id}")
    return jsonify([screenshot.to_dict() for screenshot in screenshots])

@api.route('/analytics/screenshot/<id>', methods=['DELETE'])
def delete_screenshot(id):
    screenshot = Screenshot.query.get(id)
    if not screenshot:
        return jsonify({'type': 'NOT_FOUND', 'message': 'Not found'}), 404
    db.session.delete(screenshot)
    db.session.commit()
    return jsonify(screenshot.to_dict())

@api.route('/analytics/screenshot-paginate', methods=['GET'])
@jwt_required()
def get_screenshot_paginate():
    current_user_id = get_jwt_identity()
    start = request.args.get('start', type=int)
    end = request.args.get('end', type=int)
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    # Filter by current employee
    query = Screenshot.query.filter_by(employeeId=current_user_id)
    if start:
        query = query.filter(Screenshot.timestamp >= start)
    if end:
        query = query.filter(Screenshot.timestamp <= end)
    paginated_screenshots = query.paginate(page, per_page, error_out=False)
    screenshots = paginated_screenshots.items
    return jsonify({
        'data': [screenshot.to_dict() for screenshot in screenshots],
        'total': paginated_screenshots.total,
        'pages': paginated_screenshots.pages,
        'current_page': page
    })

# Download endpoints
@api.route('/downloads/info', methods=['GET'])
def get_download_info():
    """Get available download information"""
    return jsonify({
        'version': '1.0.0',
        'releaseDate': '2025-09-10',
        'platforms': {
            'mac': {
                'intel': {
                    'dmg': '/downloads/Time-Tracker-1.0.0-x64.dmg',
                    'zip': '/downloads/Time-Tracker-1.0.0-mac-x64.zip',
                    'size': '82 MB'
                },
                'apple': {
                    'dmg': '/downloads/Time-Tracker-1.0.0-arm64.dmg',
                    'zip': '/downloads/Time-Tracker-1.0.0-mac-arm64.zip',
                    'size': '80 MB'
                }
            },
            'windows': {
                'x64': {
                    'exe': '/downloads/Time-Tracker-Setup-1.0.0-x64.exe',
                    'zip': '/downloads/Time-Tracker-1.0.0-win-x64.zip',
                    'size': '85 MB'
                },
                'x32': {
                    'exe': '/downloads/Time-Tracker-Setup-1.0.0-ia32.exe',
                    'zip': '/downloads/Time-Tracker-1.0.0-win-ia32.zip',
                    'size': '82 MB'
                }
            },
            'linux': {
                'x64': {
                    'appimage': '/downloads/Time-Tracker-1.0.0-x86_64.AppImage',
                    'deb': '/downloads/Time-Tracker-1.0.0-amd64.deb',
                    'rpm': '/downloads/Time-Tracker-1.0.0-x86_64.rpm',
                    'size': '90 MB'
                }
            }
        },
        'features': [
            'Time tracking with projects and tasks',
            'Screenshot monitoring',
            'Activity analytics',
            'Cross-platform support',
            'Secure data storage',
            'Auto-updater'
        ],
        'systemRequirements': {
            'mac': {
                'os': 'macOS 10.14 or later',
                'memory': '4 GB RAM',
                'storage': '100 MB free space',
                'processor': '64-bit Intel or Apple Silicon'
            },
            'windows': {
                'os': 'Windows 10 or later',
                'memory': '4 GB RAM',
                'storage': '100 MB free space',
                'processor': '32-bit or 64-bit'
            },
            'linux': {
                'os': 'Ubuntu 18.04+ or equivalent',
                'memory': '4 GB RAM',
                'storage': '100 MB free space',
                'processor': '64-bit x86'
            }
        }
    })

@api.route('/downloads/track', methods=['POST'])
def track_download():
    """Track download analytics"""
    data = request.get_json()
    platform = data.get('platform')
    arch = data.get('arch')
    format_type = data.get('format')
    user_agent = request.headers.get('User-Agent', '')
    
    # Log download analytics (you could store this in a database)
    current_app.logger.info(f"Download tracked: {platform}-{arch}-{format_type} from {user_agent}")
    
    return jsonify({'message': 'Download tracked successfully'})

# Static file serving for downloads (in production, use a CDN or dedicated file server)
from flask import send_from_directory
import os

@api.route('/downloads/<filename>')
def download_file(filename):
    """Serve download files"""
    try:
        # In production, you would serve these from a CDN or dedicated file server
        # For now, we'll create a downloads directory
        downloads_dir = os.path.join(os.path.dirname(__file__), 'downloads')
        
        # Create downloads directory if it doesn't exist
        if not os.path.exists(downloads_dir):
            os.makedirs(downloads_dir)
            
        # Check if file exists
        file_path = os.path.join(downloads_dir, filename)
        if not os.path.exists(file_path):
            return jsonify({'message': 'File not found. Please build the application first.'}), 404
            
        return send_from_directory(downloads_dir, filename, as_attachment=True)
        
    except Exception as e:
        current_app.logger.error(f"Download error: {str(e)}")
        return jsonify({'message': 'Download failed'}), 500

@api.route('/downloads/latest/<platform>')
def get_latest_download(platform):
    """Get the latest download URL for a specific platform"""
    platform_mapping = {
        'mac': 'Time-Tracker-1.0.0-x64.dmg',
        'windows': 'Time-Tracker-Setup-1.0.0-x64.exe',
        'linux': 'Time-Tracker-1.0.0-x86_64.AppImage'
    }
    
    if platform not in platform_mapping:
        return jsonify({'message': 'Platform not supported'}), 400
    
    # Redirect to the actual download
    from flask import redirect, url_for
    return redirect(url_for('api.download_file', filename=platform_mapping[platform]))

# Auto-updater endpoint
@api.route('/updates/check', methods=['GET'])
def check_for_updates():
    """Check for application updates"""
    current_version = request.args.get('version', '1.0.0')
    platform = request.args.get('platform', 'unknown')
    
    # In a real app, you'd check against your version database
    latest_version = '1.0.0'
    
    return jsonify({
        'currentVersion': current_version,
        'latestVersion': latest_version,
        'hasUpdate': current_version != latest_version,
        'updateUrl': f'/downloads/latest/{platform}' if current_version != latest_version else None,
        'releaseNotes': 'No updates available' if current_version == latest_version else 'New features and bug fixes available.'
    })

def register_blueprints(app):
    app.register_blueprint(api, url_prefix='/api/v1')

# Seed data endpoint for testing
@api.route('/seed', methods=['POST'])
def seed_data():
    if not current_app.config.get('ALLOW_TEST_SEED'):
        return jsonify({'message': 'Seeding not allowed'}), 403
    
    try:
        # Create test employee
        test_employee = Employee(
            id='test_employee_1',
            name='John Doe',
            email='john@test.com',
            password='password123',  # In production, hash this
            teamId='team_1',
            sharedSettingsId='settings_1',
            accountId='account_1',
            identifier='john@test.com',
            type='personal',
            organizationId='org_1',
            projects=['project_1', 'project_2']
        )
        
        # Create test projects
        test_project_1 = Project(
            id='project_1',
            name='Website Development',
            description='Building a new company website',
            employees=['test_employee_1'],
            statuses=['To Do', 'In Progress', 'Done'],
            priorities=['Low', 'Medium', 'High'],
            billable=True,
            payroll={'billRate': 50, 'overtimeBillRate': 75},
            archived=False,
            creatorId='creator_1',
            organizationId='org_1',
            teams=['team_1']
        )
        
        test_project_2 = Project(
            id='project_2',
            name='Mobile App',
            description='iOS and Android app development',
            employees=['test_employee_1'],
            statuses=['To Do', 'In Progress', 'Testing', 'Done'],
            priorities=['Low', 'Medium', 'High', 'Critical'],
            billable=True,
            payroll={'billRate': 60, 'overtimeBillRate': 90},
            archived=False,
            creatorId='creator_1',
            organizationId='org_1',
            teams=['team_1']
        )
        
        # Create test tasks
        test_task_1 = Task(
            id='task_1',
            name='Frontend Development',
            projectId='project_1',
            employees=['test_employee_1'],
            description='Develop the frontend components',
            status='To Do',
            priority='High',
            billable=True,
            payroll={'billRate': 50, 'overtimeBillRate': 75},
            creatorId='creator_1',
            organizationId='org_1',
            teams=['team_1']
        )
        
        test_task_2 = Task(
            id='task_2',
            name='Backend API',
            projectId='project_1',
            employees=['test_employee_1'],
            description='Develop REST API endpoints',
            status='In Progress',
            priority='High',
            billable=True,
            payroll={'billRate': 50, 'overtimeBillRate': 75},
            creatorId='creator_1',
            organizationId='org_1',
            teams=['team_1']
        )
        
        test_task_3 = Task(
            id='task_3',
            name='UI Design',
            projectId='project_2',
            employees=['test_employee_1'],
            description='Design mobile app UI',
            status='To Do',
            priority='Medium',
            billable=True,
            payroll={'billRate': 60, 'overtimeBillRate': 90},
            creatorId='creator_1',
            organizationId='org_1',
            teams=['team_1']
        )
        
        # Add all to database
        db.session.add(test_employee)
        db.session.add(test_project_1)
        db.session.add(test_project_2)
        db.session.add(test_task_1)
        db.session.add(test_task_2)
        db.session.add(test_task_3)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Test data seeded successfully',
            'employee': test_employee.to_dict(),
            'projects': [test_project_1.to_dict(), test_project_2.to_dict()],
            'tasks': [test_task_1.to_dict(), test_task_2.to_dict(), test_task_3.to_dict()]
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Error seeding data: {str(e)}'}), 500
