#!/bin/bash

# Time Tracker Demo Setup Script
echo "🚀 Setting up Time Tracker Demo..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Starting backend server...${NC}"
cd backend
export ALLOW_TEST_SEED=1
python3 app.py &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 5

echo -e "${GREEN}Backend started on http://localhost:5001${NC}"

# Seed test data
echo -e "${YELLOW}Seeding test data...${NC}"
curl -X POST http://localhost:5001/api/v1/seed

echo -e "${GREEN}✅ Test data seeded successfully!${NC}"

echo -e "${YELLOW}Test login credentials:${NC}"
echo -e "Email: ${GREEN}john@test.com${NC}"
echo -e "Password: ${GREEN}password123${NC} (or any password)"

echo -e "${YELLOW}Starting frontend applications...${NC}"

# Start onboarding web app
cd frontend/onboarding-web
npm install
npm start &
ONBOARDING_PID=$!
cd ../..

# Start time tracker app
cd frontend/time-tracker-app
npm install
npm start &
TRACKER_PID=$!
cd ../..

echo -e "${GREEN}✅ Applications starting...${NC}"
echo -e "${YELLOW}Access the applications at:${NC}"
echo -e "📱 Desktop App: ${GREEN}http://localhost:3000${NC}"
echo -e "🌐 Onboarding Web: ${GREEN}http://localhost:3001${NC}"
echo -e "🔧 Backend API: ${GREEN}http://localhost:5001${NC}"

echo -e "${YELLOW}📋 Demo Instructions:${NC}"
echo "1. Open the desktop app at http://localhost:3000"
echo "2. Login with: john@test.com / password123"
echo "3. Select a project and task"
echo "4. Start time tracking"
echo "5. App will take screenshots every 10 minutes"

echo -e "${RED}Press Ctrl+C to stop all services${NC}"

# Keep script running
wait

# Cleanup on exit
cleanup() {
    echo -e "${YELLOW}Stopping services...${NC}"
    kill $BACKEND_PID $ONBOARDING_PID $TRACKER_PID 2>/dev/null
    exit 0
}

trap cleanup INT
