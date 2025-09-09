# Time Tracker Application

A complete time tracking solution with desktop app and web onboarding, built according to the Insightful API specification.

## Overview

This project consists of:
1. **Backend API** - Flask-based REST API compatible with Insightful API contract
2. **Desktop App** - Electron + React time tracking application for macOS
3. **Web Onboarding** - React web app for employee onboarding

## Features

### Backend API
- Employee management (CRUD operations)
- Project management (CRUD operations)
- Task management (CRUD operations)
- Time tracking (create and query time entries)
- Screenshot management (upload and query screenshots)
- JWT-based authentication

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
