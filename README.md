# Time Tracking Application - Engineering Architecture Overview

## Table of Contents
1. [System Overview](#system-overview)
2. [High-Level Design (HLD)](#high-level-design-hld)
3. [Low-Level Design (LLD)](#low-level-design-lld)
4. [API Flow Analysis](#api-flow-analysis)
5. [Frontend Architecture](#frontend-architecture)
6. [Backend Architecture](#backend-architecture)
7. [Data Flow Diagrams](#data-flow-diagrams)
8. [Current Design Analysis](#current-design-analysis)
9. [Improvement Recommendations](#improvement-recommendations)
10. [Security Considerations](#security-considerations)

## System Overview

The Time Tracking Application is a full-stack web application designed for employee time management, project tracking, and productivity monitoring. It consists of a React frontend and a Flask backend with JWT authentication.

### Core Features
- **User Authentication**: JWT-based login system
- **Time Tracking**: Start/stop/pause timer functionality
- **Project Management**: View and manage assigned projects
- **Activity History**: Detailed time entries and screenshot monitoring
- **Screen Monitoring**: Optional screenshot capture for productivity tracking

### Technology Stack

#### Frontend
- **Framework**: React 18+
- **Styling**: Custom CSS with modern design system
- **State Management**: React Hooks (useState, useEffect)
- **HTTP Client**: Fetch API
- **Authentication**: JWT tokens stored in localStorage

#### Backend
- **Framework**: Flask (Python)
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: Flask-JWT-Extended
- **API**: RESTful endpoints
- **CORS**: Flask-CORS for cross-origin requests

## High-Level Design (HLD)

```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐
│                 │◄──────────────► │                 │
│   React Client  │                 │   Flask Server  │
│   (Frontend)    │                 │   (Backend)     │
│                 │                 │                 │
└─────────────────┘                 └─────────────────┘
         │                                   │
         │                                   │
         ▼                                   ▼
┌─────────────────┐                 ┌─────────────────┐
│   Local Storage │                 │   SQLite DB     │
│   (JWT Tokens)  │                 │   (App Data)    │
└─────────────────┘                 └─────────────────┘
```

### Architecture Layers

1. **Presentation Layer** (React Components)
2. **Service Layer** (API Communication)
3. **Business Logic Layer** (Flask Routes)
4. **Data Access Layer** (SQLAlchemy Models)
5. **Database Layer** (SQLite)

## Low-Level Design (LLD)

### Component Architecture

```
App.js
├── Login.js (Authentication)
└── Dashboard.js (Main Interface)
    ├── Timer.js (Time Tracking)
    │   └── ScreenshotMonitor.js (Screen Capture)
    ├── ProjectsList.js (Project Display)
    └── ActivityHistory.js (Historical Data)
```

### Database Schema

```sql
-- Core Tables
Employee (id, name, email, password, teamId, organizationId, ...)
Project (id, name, description, employees, billable, ...)
Task (id, name, projectId, status, priority, ...)
TimeEntry (id, start, end, projectId, taskId, employeeId, ...)
Screenshot (id, timestamp, employeeId, projectId, app, title, ...)
```

### API Endpoint Structure

```
/auth/
├── login          POST   - User authentication
└── me             GET    - Current user info

/employee/
├── /               POST   - Create employee
├── /{id}          GET    - Get employee details
└── /{id}/projects GET    - Get employee projects

/project/
├── /              POST   - Create project
├── /{id}          GET    - Get project details
└── /{id}/tasks    GET    - Get project tasks

/time/
├── start          POST   - Start time tracking
├── stop           POST   - Stop time tracking
└── entries        GET    - Get time entries

/screenshot/
├── /              POST   - Upload screenshot
└── /              GET    - Get screenshots
```

## API Flow Analysis

### 1. Authentication Flow

```
Frontend ──POST /auth/login──► Backend
         ◄──JWT Token────────  
         │
         ▼
    Store in localStorage
         │
         ▼
    Set Authorization header for future requests
```

**What happens when user clicks Login:**
1. Frontend collects email/password from form
2. Sends POST request to `/auth/login`
3. Backend validates credentials against Employee table
4. If valid, generates JWT token with employee ID
5. Returns token + employee data to frontend
6. Frontend stores token in localStorage
7. Redirects to Dashboard component

### 2. Dashboard Initialization Flow

```
Dashboard.js Mount ──GET /employee/{id}/projects──► Backend
                   ◄──Projects Array────────────   
                   │
                   ▼
               Render tabs: Timer | Projects | History
```

**What happens when Dashboard loads:**
1. `useEffect` triggers on component mount
2. Fetches projects using stored JWT token
3. Backend queries Project table for user's projects
4. Returns filtered project list
5. Frontend updates state and renders navigation tabs
6. Default 'timer' tab becomes active

### 3. Timer Operation Flow

```
Start Timer ──POST /time/start──► Backend ──INSERT TimeEntry──► Database
            ◄──Entry ID────────   │
            │                     ▼
            ▼                 Start Screenshot Timer (if enabled)
        Update UI State            │
            │                     ▼
            ▼                 POST /screenshot/ (periodic)
    Start Local Timer
            │
            ▼
Stop Timer ──POST /time/stop───► Backend ──UPDATE TimeEntry──► Database
           ◄──Final Entry─────               (set end time)
```

**What happens when user clicks Start:**
1. Validates project selection
2. Collects system information
3. Sends POST to `/time/start` with:
   - employeeId, projectId, taskId
   - start timestamp, timezone
   - system info (OS, computer name, etc.)
4. Backend creates new TimeEntry record
5. Frontend starts local timer interval
6. If screenshot monitoring enabled, starts capture timer
7. UI updates to show running state

**What happens when user clicks Stop:**
1. Sends POST to `/time/stop` with entry ID
2. Backend updates TimeEntry with end time
3. Calculates total duration
4. Frontend stops all timers
5. UI returns to stopped state
6. Screenshot monitoring stops

### 4. Activity History Flow

```
History Tab Click ──GET /time/entries?date=X──► Backend
                  ◄──TimeEntries Array──────   │
                  │                            ▼
                  ├──GET /screenshot?date=X──► Query Screenshots
                  ◄──Screenshots Array──────   
                  │
                  ▼
              Merge & Display Timeline
```

**What happens when user clicks Activity History:**
1. Component triggers data fetch with current date
2. Makes parallel requests:
   - GET `/time/entries` with date filters
   - GET `/screenshot` with same filters
3. Backend queries both TimeEntry and Screenshot tables
4. Filters by employeeId and date range
5. Returns paginated results
6. Frontend merges data into timeline view
7. Renders activity cards with screenshots

### 5. Screenshot Monitoring Flow

```
Timer Running ──Timer Interval (30s)──► Capture Screen
              │                         │
              ▼                         ▼
         Check Permissions          Get Active Window
              │                         │
              ▼                         ▼
        Request if needed          POST /screenshot/
              │                         │
              ▼                         ▼
         Retry/Skip               Store in Database
```

**What happens during screenshot monitoring:**
1. Timer checks screen capture permissions
2. Every 30 seconds (configurable), captures:
   - Screenshot data (base64 or file)
   - Active application name
   - Window title
   - Timestamp
3. Sends POST to `/screenshot` endpoint
4. Backend stores in Screenshot table
5. Links to current TimeEntry

## Frontend Architecture

### State Management Strategy

```javascript
// Component Level State
const [isRunning, setIsRunning] = useState(false);
const [time, setTime] = useState(0);
const [projects, setProjects] = useState([]);

// No global state management (Redux/Context)
// Each component manages its own state
// Data flows down via props
// Events bubble up via callbacks
```

### Component Communication

```
Dashboard (Parent)
├── State: projects, activeTab, employee
├── Props Down: ├── Timer: projects, employee, token
│              ├── ProjectsList: projects, loading
│              └── ActivityHistory: employee, token, refreshTrigger
└── Events Up: onLogout, tab changes
```

### Data Fetching Patterns

```javascript
// Standard pattern across components
useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setState(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, [dependencies]);
```

## Backend Architecture

### Route Structure

```python
# routes.py - All API endpoints
├── Authentication routes (/auth/*)
├── Employee routes (/employee/*)
├── Project routes (/project/*)
├── Time tracking routes (/time/*)
└── Screenshot routes (/screenshot/*)

# models.py - Database models
├── Employee (User management)
├── Project (Project data)
├── Task (Task management)
├── TimeEntry (Time tracking)
└── Screenshot (Activity monitoring)
```

### Database Design Patterns

```python
# Base Model Pattern
class BaseModel:
    id = db.Column(db.String, primary_key=True)
    createdAt = db.Column(db.DateTime, default=datetime.utcnow)
    updatedAt = db.Column(db.DateTime, onupdate=datetime.utcnow)

# Relationship Pattern
class TimeEntry(db.Model):
    employeeId = db.Column(db.String, db.ForeignKey('employee.id'))
    projectId = db.Column(db.String, db.ForeignKey('project.id'))
    taskId = db.Column(db.String, db.ForeignKey('task.id'))
```

### Authentication Flow

```python
@jwt_required()
def protected_route():
    current_user_id = get_jwt_identity()
    # Use current_user_id for data filtering
```

## Data Flow Diagrams

### Time Entry Creation Flow

```
User Action → Frontend Validation → API Call → Backend Processing → Database Write → Response → UI Update
     ↓               ↓                  ↓              ↓                   ↓            ↓         ↓
Start Timer → Check Project → POST /time/start → Create TimeEntry → INSERT SQL → Return ID → Show Running
```

### Activity History Retrieval Flow

```
Tab Click → Date Selection → Multiple API Calls → Data Aggregation → UI Rendering
    ↓            ↓                ↓                     ↓              ↓
History Tab → Set Filters → GET entries + screenshots → Merge Results → Timeline View
```

## Current Design Analysis

### Strengths

1. **Simple Architecture**: Easy to understand and maintain
2. **Clear Separation**: Frontend/backend boundaries well-defined
3. **RESTful API**: Standard HTTP methods and status codes
4. **Component Modularity**: React components are focused and reusable
5. **JWT Security**: Stateless authentication mechanism

### Weaknesses

1. **State Management**: No centralized state, data duplication across components
2. **Error Handling**: Inconsistent error handling patterns
3. **Data Validation**: Limited client-side and server-side validation
4. **Performance**: No caching, excessive API calls
5. **Testing**: No apparent testing infrastructure
6. **Security**: Basic authentication, no password hashing in demo
7. **Scalability**: SQLite not suitable for production
8. **Real-time Updates**: No WebSocket or real-time communication

## Improvement Recommendations

### High Priority (P0)

#### 1. Security Enhancements
```python
# Implement proper password hashing
from werkzeug.security import generate_password_hash, check_password_hash

class Employee(db.Model):
    password_hash = db.Column(db.String(255))
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
```

#### 2. Database Migration
```python
# Move to PostgreSQL for production
DATABASE_URI = 'postgresql://user:pass@localhost/timetracker'

# Add database migrations
from flask_migrate import Migrate
migrate = Migrate(app, db)
```

#### 3. Input Validation
```python
# Add Marshmallow schemas
from marshmallow import Schema, fields, validate

class TimeEntrySchema(Schema):
    projectId = fields.Str(required=True, validate=validate.Length(min=1))
    start = fields.Integer(required=True, validate=validate.Range(min=0))
    note = fields.Str(validate=validate.Length(max=500))
```

### Medium Priority (P1)

#### 4. State Management
```javascript
// Implement Context API or Redux
const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  
  return (
    <AppContext.Provider value={{ user, projects, setUser, setProjects }}>
      {children}
    </AppContext.Provider>
  );
};
```

#### 5. Error Handling
```javascript
// Centralized error handler
class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const apiCall = async (url, options) => {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new ApiError(
        response.statusText, 
        response.status, 
        await response.json()
      );
    }
    return await response.json();
  } catch (error) {
    // Handle different error types
    throw error;
  }
};
```

#### 6. Performance Optimization
```javascript
// Implement React.memo and useMemo
const Timer = React.memo(({ projects, employee }) => {
  const memoizedProjects = useMemo(() => 
    projects.filter(p => !p.archived), [projects]
  );
  
  return <TimerComponent projects={memoizedProjects} />;
});

// Add request caching
const cache = new Map();
const cachedFetch = async (url, options) => {
  const cacheKey = `${url}${JSON.stringify(options)}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  const result = await fetch(url, options);
  cache.set(cacheKey, result);
  return result;
};
```

### Low Priority (P2)

#### 7. Real-time Features
```python
# Add WebSocket support
from flask_socketio import SocketIO, emit

socketio = SocketIO(app, cors_allowed_origins="*")

@socketio.on('start_timer')
def handle_timer_start(data):
    # Process timer start
    emit('timer_started', {'status': 'running'}, broadcast=True)
```

#### 8. Testing Infrastructure
```javascript
// Unit tests with Jest
import { render, screen, fireEvent } from '@testing-library/react';
import Timer from './Timer';

test('starts timer when start button clicked', () => {
  render(<Timer projects={[]} employee={{}} />);
  const startButton = screen.getByText('Start');
  fireEvent.click(startButton);
  expect(screen.getByText('Stop')).toBeInTheDocument();
});
```

```python
# Backend tests with pytest
import pytest
from app import create_app

@pytest.fixture
def client():
    app = create_app('testing')
    with app.test_client() as client:
        yield client

def test_login(client):
    response = client.post('/auth/login', json={
        'email': 'test@example.com',
        'password': 'password'
    })
    assert response.status_code == 200
```

#### 9. Monitoring and Logging
```python
# Add structured logging
import logging
import structlog

logger = structlog.get_logger()

@api.route('/time/start', methods=['POST'])
@jwt_required()
def start_timer():
    try:
        logger.info("Timer start requested", user_id=get_jwt_identity())
        # ... timer logic
    except Exception as e:
        logger.error("Timer start failed", error=str(e))
        raise
```

#### 10. Docker Containerization
```dockerfile
# Dockerfile
FROM node:16-alpine as frontend
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM python:3.9-alpine
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
COPY --from=frontend /app/build ./static
CMD ["python", "app.py"]
```

## Security Considerations

### Current Vulnerabilities

1. **Password Storage**: Passwords stored in plain text
2. **SQL Injection**: No parameterized queries validation
3. **XSS Protection**: No input sanitization
4. **CSRF Protection**: No CSRF tokens
5. **Rate Limiting**: No API rate limiting
6. **Session Management**: No session invalidation

### Recommended Security Measures

```python
# 1. Password Security
from argon2 import PasswordHasher
ph = PasswordHasher()

# 2. Rate Limiting
from flask_limiter import Limiter
limiter = Limiter(app, key_func=get_remote_address)

@api.route('/auth/login', methods=['POST'])
@limiter.limit("5 per minute")
def login():
    pass

# 3. Input Validation
from flask_wtf.csrf import CSRFProtect
csrf = CSRFProtect(app)

# 4. SQL Injection Protection
# Already handled by SQLAlchemy ORM

# 5. HTTPS Enforcement
from flask_talisman import Talisman
Talisman(app, force_https=True)
```

## Conclusion

The current time tracking application provides a solid foundation with clean separation of concerns and modern technology choices. However, it requires significant improvements in security, performance, and scalability before production deployment. The recommended improvements should be implemented in priority order to ensure a robust, secure, and maintainable application.

### Next Steps

1. **Immediate**: Implement security fixes (password hashing, input validation)
2. **Short-term**: Add error handling and state management
3. **Medium-term**: Performance optimization and testing
4. **Long-term**: Real-time features and advanced monitoring

This architecture documentation should be updated as the system evolves and new requirements emerge.

### Desktop Application
- User authentication
- Project and task selection
- Time tracking with start/stop/pause functionality
- Automatic screenshot capture (every 10 minutes)
- System information collection (IP, MAC, etc.)
- Real-time timer display

### Web Onboarding
- Employee account verification
- Desktop app download interface
- Setup instructions

## Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Set environment variable to allow seeding test data
export ALLOW_TEST_SEED=1

# Start the backend server
python app.py
```

The backend will run on `http://localhost:5001`

### 2. Seed Test Data

```bash
curl -X POST http://localhost:5001/api/v1/seed
```

This creates a test employee:
- Email: `john@test.com`
- Password: `password123` (any password works for demo)
- Pre-configured projects and tasks

### 3. Desktop App Setup

```bash
cd frontend/time-tracker-app
npm install
npm start
```

For Electron (desktop) mode:
```bash
npm run electron-dev
```

To build for distribution:
```bash
npm run dist
```

### 4. Web Onboarding Setup

```bash
cd frontend/onboarding-web
npm install
npm start
```

## Usage

### Desktop Application

1. Launch the desktop app
2. Login with: `john@test.com` / `password123` (or any password)
3. Select a project and task from the dropdowns
4. Click "Start" to begin time tracking
5. The app will automatically take screenshots every 10 minutes
6. Click "Stop" to end the session and save the time entry

### API Testing

The backend is fully compatible with the Insightful API specification. You can test endpoints using:

```bash
# Get all employees
curl -H "Authorization: Bearer <token>" http://localhost:5001/api/v1/employee

# Get time entries
curl -H "Authorization: Bearer <token>" http://localhost:5001/api/v1/analytics/window?start=1592498100575&end=1592929252004

# Get screenshots
curl -H "Authorization: Bearer <token>" http://localhost:5001/api/v1/analytics/screenshot
```

## Architecture

### Backend (Flask)
- `app.py` - Main application entry point
- `models.py` - SQLAlchemy database models
- `routes.py` - API endpoints and business logic
- Uses SQLite database (`time_tracking.db`)

### Desktop App (Electron + React)
- `public/main.js` - Electron main process
- `src/App.js` - React application entry point
- `src/components/` - React components (Login, Dashboard, Timer, etc.)
- Screenshot capture using Electron's desktopCapturer API
- System info collection using Node.js APIs

### Database Schema

- **Employee** - User accounts and authentication
- **Project** - Work projects with assigned employees
- **Task** - Individual tasks within projects
- **TimeEntry** - Time tracking records
- **Screenshot** - Captured screenshots with metadata

## macOS Permissions

The desktop app requires screen recording permissions to capture screenshots:

1. Go to System Preferences > Security & Privacy > Privacy
2. Select "Screen Recording" from the left sidebar
3. Add the Time Tracker app to the allowed list

## API Compatibility

This implementation follows the Insightful API specification:
- All endpoints return data in the expected format
- Timestamps are in Unix milliseconds
- Error responses follow the expected structure
- Authentication uses JWT tokens

## Development

### Adding New Features

1. **Backend**: Add new routes in `routes.py` and models in `models.py`
2. **Desktop**: Add new React components in `src/components/`
3. **Database**: Modify models and run migrations

### Testing

- Backend: Use pytest or manual API testing
- Frontend: Use React testing utilities
- Integration: Test full flow from login to time tracking

## Deployment

### Backend
- Deploy to cloud platforms (Heroku, AWS, etc.)
- Use PostgreSQL in production instead of SQLite
- Set proper environment variables

### Desktop App
- Build with `npm run dist`
- Sign the application for macOS distribution
- Distribute via direct download or app store

### Web App
- Build with `npm run build`
- Deploy to static hosting (Netlify, Vercel, etc.)

## Security Considerations

- Passwords should be hashed in production
- JWT tokens should have proper expiration
- Screenshot data should be encrypted in transit
- API rate limiting should be implemented

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is for demonstration purposes only.
