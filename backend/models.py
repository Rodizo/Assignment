from flask_sqlalchemy import SQLAlchemy
import datetime

db = SQLAlchemy()

class Employee(db.Model):
    id = db.Column(db.String, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(200))  # In production, hash this
    temp_password = db.Column(db.String(200))  # Temporary password for onboarding
    password_changed = db.Column(db.Boolean, default=False)  # Track if user changed password
    onboarding_completed = db.Column(db.Boolean, default=False)  # Track onboarding status
    teamId = db.Column(db.String)
    title = db.Column(db.String)
    sharedSettingsId = db.Column(db.String)
    accountId = db.Column(db.String)
    identifier = db.Column(db.String)
    type = db.Column(db.String)
    organizationId = db.Column(db.String)
    projects = db.Column(db.JSON)
    deactivated = db.Column(db.DateTime, nullable=True)
    invited = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        result = {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'teamId': self.teamId,
            'sharedSettingsId': self.sharedSettingsId,
            'accountId': self.accountId,
            'identifier': self.identifier,
            'type': self.type,
            'organizationId': self.organizationId,
            'projects': self.projects or [],
            'deactivated': int(self.deactivated.timestamp() * 1000) if self.deactivated else 0,
            'invited': int(self.invited.timestamp() * 1000) if self.invited else None,
            'createdAt': int(self.createdAt.timestamp() * 1000) if self.createdAt else None,
            'password_changed': self.password_changed,
            'onboarding_completed': self.onboarding_completed
        }
        if self.title:
            result['title'] = self.title
        return result

class Project(db.Model):
    id = db.Column(db.String, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String)
    employees = db.Column(db.JSON)
    statuses = db.Column(db.JSON)
    priorities = db.Column(db.JSON)
    billable = db.Column(db.Boolean)
    payroll = db.Column(db.JSON)
    archived = db.Column(db.Boolean, default=False)
    creatorId = db.Column(db.String)
    organizationId = db.Column(db.String)
    teams = db.Column(db.JSON)
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'employees': self.employees,
            'statuses': self.statuses,
            'priorities': self.priorities,
            'billable': self.billable,
            'payroll': self.payroll,
            'archived': self.archived,
            'creatorId': self.creatorId,
            'organizationId': self.organizationId,
            'teams': self.teams,
            'createdAt': int(self.createdAt.timestamp() * 1000) if self.createdAt else None
        }

class Task(db.Model):
    id = db.Column(db.String, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    projectId = db.Column(db.String, db.ForeignKey('project.id'), nullable=False)
    employees = db.Column(db.JSON)
    description = db.Column(db.String)
    status = db.Column(db.String)
    priority = db.Column(db.String, default='low')
    billable = db.Column(db.Boolean)
    payroll = db.Column(db.JSON)
    deadline = db.Column(db.BigInteger)
    labels = db.Column(db.JSON)
    creatorId = db.Column(db.String)
    organizationId = db.Column(db.String)
    teams = db.Column(db.JSON)
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        result = {
            'id': self.id,
            'name': self.name,
            'projectId': self.projectId,
            'employees': self.employees or [],
            'description': self.description,
            'status': self.status,
            'priority': self.priority or 'low',
            'billable': self.billable,
            'creatorId': self.creatorId,
            'organizationId': self.organizationId,
            'teams': self.teams or [],
            'createdAt': int(self.createdAt.timestamp() * 1000) if self.createdAt else None
        }
        if self.payroll:
            result['payroll'] = self.payroll
        if self.deadline:
            result['deadline'] = self.deadline
        if self.labels:
            result['labels'] = self.labels
        return result

class TimeEntry(db.Model):
    id = db.Column(db.String, primary_key=True)
    type = db.Column(db.String)
    note = db.Column(db.String)
    start = db.Column(db.BigInteger)
    end = db.Column(db.BigInteger)
    timezoneOffset = db.Column(db.Integer)
    shiftId = db.Column(db.String)
    projectId = db.Column(db.String, db.ForeignKey('project.id'))
    taskId = db.Column(db.String, db.ForeignKey('task.id'))
    paid = db.Column(db.Boolean)
    billable = db.Column(db.Boolean)
    overtime = db.Column(db.Boolean)
    billRate = db.Column(db.Float)
    overtimeBillRate = db.Column(db.Float)
    payRate = db.Column(db.Float)
    overtimePayRate = db.Column(db.Float)
    taskStatus = db.Column(db.String)
    taskPriority = db.Column(db.String)
    user = db.Column(db.String)
    computer = db.Column(db.String)
    domain = db.Column(db.String)
    name = db.Column(db.String)
    hwid = db.Column(db.String)
    os = db.Column(db.String)
    osVersion = db.Column(db.String)
    processed = db.Column(db.Boolean)
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    updatedAt = db.Column(db.DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    employeeId = db.Column(db.String, db.ForeignKey('employee.id'))
    teamId = db.Column(db.String)
    sharedSettingsId = db.Column(db.String)
    organizationId = db.Column(db.String)
    startTranslated = db.Column(db.BigInteger)
    endTranslated = db.Column(db.BigInteger)
    negativeTime = db.Column(db.Integer)
    deletedScreenshots = db.Column(db.Integer)
    _index = db.Column(db.String)

    def to_dict(self):
        return {
            'id': self.id,
            'type': self.type,
            'note': self.note,
            'start': self.start,
            'end': self.end,
            'timezoneOffset': self.timezoneOffset,
            'shiftId': self.shiftId,
            'projectId': self.projectId,
            'taskId': self.taskId,
            'paid': self.paid,
            'billable': self.billable,
            'overtime': self.overtime,
            'billRate': self.billRate,
            'overtimeBillRate': self.overtimeBillRate,
            'payRate': self.payRate,
            'overtimePayRate': self.overtimePayRate,
            'taskStatus': self.taskStatus,
            'taskPriority': self.taskPriority,
            'user': self.user,
            'computer': self.computer,
            'domain': self.domain,
            'name': self.name,
            'hwid': self.hwid,
            'os': self.os,
            'osVersion': self.osVersion,
            'processed': self.processed,
            'createdAt': self.createdAt.isoformat() + 'Z',
            'updatedAt': self.updatedAt.isoformat() + 'Z',
            'employeeId': self.employeeId,
            'teamId': self.teamId,
            'sharedSettingsId': self.sharedSettingsId,
            'organizationId': self.organizationId,
            'startTranslated': self.startTranslated,
            'endTranslated': self.endTranslated,
            'negativeTime': self.negativeTime,
            'deletedScreenshots': self.deletedScreenshots,
            '_index': self._index
        }

class Screenshot(db.Model):
    id = db.Column(db.String, primary_key=True)
    type = db.Column(db.String)
    timestamp = db.Column(db.BigInteger)
    timezoneOffset = db.Column(db.Integer)
    app = db.Column(db.String)
    appFileName = db.Column(db.String)
    appFilePath = db.Column(db.String)
    title = db.Column(db.String)
    url = db.Column(db.String)
    document = db.Column(db.String)
    windowId = db.Column(db.String)
    shiftId = db.Column(db.String)
    projectId = db.Column(db.String, db.ForeignKey('project.id'))
    taskId = db.Column(db.String, db.ForeignKey('task.id'))
    taskStatus = db.Column(db.String)
    taskPriority = db.Column(db.String)
    user = db.Column(db.String)
    computer = db.Column(db.String)
    domain = db.Column(db.String)
    name = db.Column(db.String)
    hwid = db.Column(db.String)
    os = db.Column(db.String)
    osVersion = db.Column(db.String)
    active = db.Column(db.Boolean)
    processed = db.Column(db.Boolean)
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    updatedAt = db.Column(db.DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    employeeId = db.Column(db.String, db.ForeignKey('employee.id'))
    teamId = db.Column(db.String)
    sharedSettingsId = db.Column(db.String)
    organizationId = db.Column(db.String)
    appId = db.Column(db.String)
    appLabelId = db.Column(db.String)
    categoryId = db.Column(db.String)
    categoryLabelId = db.Column(db.String)
    productivity = db.Column(db.Integer)
    site = db.Column(db.String)
    timestampTranslated = db.Column(db.BigInteger)
    _index = db.Column(db.String)
    link = db.Column(db.String)

    def to_dict(self):
        return {
            'id': self.id,
            'type': self.type,
            'timestamp': self.timestamp,
            'timezoneOffset': self.timezoneOffset,
            'app': self.app,
            'appFileName': self.appFileName,
            'appFilePath': self.appFilePath,
            'title': self.title,
            'url': self.url,
            'document': self.document,
            'windowId': self.windowId,
            'shiftId': self.shiftId,
            'projectId': self.projectId,
            'taskId': self.taskId,
            'taskStatus': self.taskStatus,
            'taskPriority': self.taskPriority,
            'user': self.user,
            'computer': self.computer,
            'domain': self.domain,
            'name': self.name,
            'hwid': self.hwid,
            'os': self.os,
            'osVersion': self.osVersion,
            'active': self.active,
            'processed': self.processed,
            'createdAt': self.createdAt.isoformat() + 'Z',
            'updatedAt': self.updatedAt.isoformat() + 'Z',
            'employeeId': self.employeeId,
            'teamId': self.teamId,
            'sharedSettingsId': self.sharedSettingsId,
            'organizationId': self.organizationId,
            'appId': self.appId,
            'appLabelId': self.appLabelId,
            'categoryId': self.categoryId,
            'categoryLabelId': self.categoryLabelId,
            'productivity': self.productivity,
            'site': self.site,
            'timestampTranslated': self.timestampTranslated,
            '_index': self._index,
            'link': self.link
        }