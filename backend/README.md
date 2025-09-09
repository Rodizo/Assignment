# Time Tracking Backend API

A Flask-based backend API that implements the Insightful API contract for time tracking and employee monitoring.

## Features

- **Employee Management**: CRUD operations for employees with deactivation support
- **Project Management**: Full project lifecycle management with team assignments
- **Task Management**: Task creation, assignment, and tracking
- **Time Tracking**: Time entry logging and analytics
- **Screenshot Management**: Screenshot capture and retrieval with permission flags
- **JWT Authentication**: Secure API access with JWT tokens

## API Endpoints

### Employee API (`/api/v1/employee`)
- `POST /` - Create employee
- `GET /{id}` - Get employee by ID
- `GET /` - List all employees
- `PUT /{id}` - Update employee
- `GET /deactivate/{id}` - Deactivate employee
- `POST /auth/login` - Login (for testing)

### Project API (`/api/v1/project`)
- `POST /` - Create project
- `GET /{id}` - Get project by ID
- `GET /` - List all projects
- `PUT /{id}` - Update project
- `DELETE /{id}` - Delete project

### Task API (`/api/v1/task`)
- `POST /` - Create task
- `GET /{id}` - Get task by ID
- `PUT /{id}` - Update task
- `DELETE /{id}` - Delete task

### Time Tracking API (`/api/v1/analytics`)
- `GET /window` - Get time entries (window analytics)
- `GET /project-time` - Get project time analytics

### Screenshot API (`/api/v1/analytics`)
- `GET /screenshot` - Get screenshots
- `GET /screenshot-paginate` - Get screenshots with pagination
- `DELETE /screenshot/{id}` - Delete screenshot

---

## Endpoint-by-Endpoint Detailed Reference

This section explains what each endpoint does, its input validation, the internal logic, and the database tables it reads/writes.

### Authentication
- All endpoints (except `POST /api/v1/employee/auth/login`) require `Authorization: Bearer <token>`.
- Tokens are issued by `POST /api/v1/employee/auth/login`. For this trial, login accepts any email and returns a JWT.

Tables: none (login is stateless in this demo).

---

### Employee API (`/api/v1/employee`)

1) `POST /api/v1/employee`
- Purpose: Create a new employee.
- Validates: `name`, `email`, `teamId`, `sharedSettingsId` required; unique `email` enforced.
- Logic: Checks duplicates by email. Creates a row with defaults for timestamps and flags.
- Writes: `employees`
- Reads: `employees` (duplicate email check)

2) `GET /api/v1/employee/{id}`
- Purpose: Fetch a single employee by ID.
- Validates: `id` exists.
- Reads: `employees`, plus relationship to `employee_projects` to return assigned project IDs.

3) `GET /api/v1/employee`
- Purpose: List all employees.
- Reads: `employees` (+ project associations to serialize `projects` array).

4) `PUT /api/v1/employee/{id}`
- Purpose: Update employee fields.
- Accepts: `name`, `email`, `teamId`, `title`, `sharedSettingsId`, `accountId`, `projects`.
- Logic: Updates scalar fields; if `projects` array provided, resolves those project IDs and updates many-to-many via `employee_projects`.
- Writes: `employees`, `employee_projects`
- Reads: `employees`, `projects` (to resolve IDs)

5) `GET /api/v1/employee/deactivate/{id}`
- Purpose: Deactivate an employee (sets a deactivation timestamp in ms).
- Logic: If already deactivated (non-zero), returns 409; otherwise sets a timestamp.
- Writes: `employees`
- Reads: `employees`

6) `POST /api/v1/employee/auth/login`
- Purpose: Issue a JWT for testing.
- Input: `{ email }` (not persisted).
- Reads/Writes: none.

Tables involved: `employees`, `employee_projects` (link table between `employees` and `projects`).

---

### Project API (`/api/v1/project`)

1) `POST /api/v1/project`
- Purpose: Create a project.
- Validates: `name` required.
- Accepts: `description`, `employees` (array of employee IDs), `statuses`, `priorities`, `billable`, `payroll`, `teams`, `deadline`, `screenshotSettings`.
- Logic: Creates project, then (if `employees` provided) resolves employee IDs and updates many-to-many via `employee_projects`.
- Writes: `projects`, `employee_projects`
- Reads: `employees` (to resolve IDs)

2) `GET /api/v1/project/{id}`
- Purpose: Fetch project by ID.
- Reads: `projects`, `employee_projects` (serialized as `employees` array on output)

3) `GET /api/v1/project`
- Purpose: List all projects.
- Reads: `projects` (+ associations when serializing)

4) `PUT /api/v1/project/{id}`
- Purpose: Update fields, optionally reassign employees.
- Writes: `projects`, `employee_projects`
- Reads: `projects`, `employees` (to resolve any incoming assignment IDs)

5) `DELETE /api/v1/project/{id}`
- Purpose: Delete a project and return the deleted record representation.
- Writes: `projects`
- Reads: `projects`

Tables involved: `projects`, `employee_projects`.

---

### Task API (`/api/v1/task`)

1) `POST /api/v1/task`
- Purpose: Create a task within a project.
- Validates: `name`, `projectId` required; verifies `projectId` exists.
- Accepts: `description`, `status`, `priority`, `billable`, `payroll`, `teams`, `deadline`, `labels`, `employees`.
- Logic: Creates task, then (if `employees` provided) links employees via `task_employees`.
- Writes: `tasks`, `task_employees`
- Reads: `projects` (validate project), `employees` (resolve IDs)

2) `GET /api/v1/task/{id}`
- Purpose: Fetch task by ID.
- Reads: `tasks`, `task_employees` (serialized as `employees` array)

3) `PUT /api/v1/task/{id}`
- Purpose: Update task fields and assignments.
- Writes: `tasks`, `task_employees`
- Reads: `tasks`, `employees` (resolve IDs)

4) `DELETE /api/v1/task/{id}`
- Purpose: Delete a task and return the deleted record representation.
- Writes: `tasks`
- Reads: `tasks`

Tables involved: `tasks`, `task_employees` (link table between `tasks` and `employees`).

---

### Time Analytics API (`/api/v1/analytics`)

1) `GET /api/v1/analytics/window`
- Purpose: Return time entry records (window analytics) in a time range.
- Query: `start` (ms), `end` (ms) required; optional `employeeId`, `projectId`, `taskId`.
- Logic: Filters `time_entries` by range and optional IDs, returns raw entries.
- Reads: `time_entries`

2) `GET /api/v1/analytics/project-time`
- Purpose: Aggregate total time and cost/income per project for a time range.
- Query: `start` (ms), `end` (ms) required; optional `employeeId`, `projectId`, `taskId`.
- Logic: Queries `time_entries`, groups by `projectId`, sums duration, computes income (`billRate * hours`) and costs (`payRate * hours`).
- Reads: `time_entries`

3) `POST /api/v1/analytics/time-entry`
- Purpose: Create a time entry (for the local app clocking use-case).
- Validates: `start`, `end`, `projectId`, `taskId`, `employeeId`; ensures `end >= start`.
- Verifies referential integrity: `projectId`, `taskId`, `employeeId` exist.
- Logic: Inserts a detailed time entry row with optional billing/pay rates, device metadata, and flags.
- Writes: `time_entries`
- Reads: `projects`, `tasks`, `employees` (validate IDs)

Tables involved: `time_entries`.

---

### Screenshot API (`/api/v1/analytics`)

1) `GET /api/v1/analytics/screenshot`
- Purpose: Return screenshot records for a time range (optionally filtered).
- Query: `start` (ms), `end` (ms) required; optional `employeeId`, `projectId`, `taskId`.
- Reads: `screenshots`

2) `GET /api/v1/analytics/screenshot-paginate`
- Purpose: Paginated screenshot listing.
- Query: `start` (ms), `end` (ms) required; optional `employeeId`, `projectId`, `taskId`; `page` (default 1), `per_page` (default 50).
- Reads: `screenshots`

3) `DELETE /api/v1/analytics/screenshot/{id}`
- Purpose: Delete a screenshot and (if present) its local file reference.
- Writes: `screenshots`
- Reads: `screenshots`

4) `POST /api/v1/analytics/screenshot`
- Purpose: Create a screenshot record (for the local app capture use-case).
- Validates: `timestamp`, `projectId`, `taskId`, `employeeId`.
- Verifies referential integrity: `projectId`, `taskId`, `employeeId` exist.
- Logic: Inserts a screenshot with metadata (app, title, permission flags, OS info, etc.).
- Writes: `screenshots`
- Reads: `projects`, `tasks`, `employees` (validate IDs)

Tables involved: `screenshots`.

---

### Association Tables
- `employee_projects` (many-to-many): Links employees to projects; written when assigning employees to a project or updating an employee's `projects` list.
- `task_employees` (many-to-many): Links employees to tasks; written on task creation/update when `employees` provided.

---

## Notes on Data Model
- All timestamps returned in JSON are milliseconds (or ISO strings for some `createdAt`/`updatedAt`).
- Monetary metrics are simple calculations on `time_entries` durations; no currency handling in this trial.
- `permissionGranted` on screenshots represents whether local screen recording permissions were enabled at capture time.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Application**
   ```bash
   python app.py
   ```

3. **Database**
   - SQLite database will be created automatically (`time_tracking.db`)
   - Tables are created on first run

## Configuration

Update the following in `app.py` for production:
- `SECRET_KEY`: Change to a secure random string
- `JWT_SECRET_KEY`: Change to a secure random string
- `SQLALCHEMY_DATABASE_URI`: Update for your database (PostgreSQL recommended)

## Authentication

All endpoints (except login) require JWT authentication:
```
Authorization: Bearer <your-jwt-token>
```

For testing, use the login endpoint:
```bash
curl -X POST http://localhost:5000/api/v1/employee/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

## Example Usage

### Create an Employee
```bash
curl -X POST http://localhost:5000/api/v1/employee \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "teamId": "team123",
    "sharedSettingsId": "settings123"
  }'
```

### Create a Project
```bash
curl -X POST http://localhost:5000/api/v1/project \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "My Project",
    "description": "Project description",
    "employees": ["employee-id"],
    "billable": true
  }'
```

## Database Schema

The API uses the following main entities:
- **Employee**: User accounts with team assignments
- **Project**: Work projects with employee assignments
- **Task**: Individual tasks within projects
- **TimeEntry**: Time tracking records
- **Screenshot**: Screenshot captures with metadata

## Development Notes

- The API follows the Insightful API contract specifications
- All timestamps are in milliseconds (Unix timestamp * 1000)
- Screenshot files are stored locally (configure for cloud storage in production)
- JWT tokens expire after 24 hours by default
