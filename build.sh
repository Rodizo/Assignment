#!/bin/bash

# Build script for Time Tracker application
# This script builds the application for all supported platforms

set -e  # Exit on any error

echo "🚀 Starting Time Tracker build process..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the directory of this script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
APP_DIR="$SCRIPT_DIR/frontend/time-tracker-app"
BACKEND_DIR="$SCRIPT_DIR/backend"
DOWNLOADS_DIR="$BACKEND_DIR/downloads"

# Function to print colored output
print_status() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
print_status "Checking prerequisites..."

if ! command_exists npm; then
    print_error "npm is not installed. Please install Node.js and npm."
    exit 1
fi

if ! command_exists node; then
    print_error "Node.js is not installed. Please install Node.js."
    exit 1
fi

print_success "Prerequisites check passed"

# Navigate to app directory
print_status "Navigating to app directory: $APP_DIR"
cd "$APP_DIR"

# Install dependencies
print_status "Installing dependencies..."
npm install
print_success "Dependencies installed"

# Build React app
print_status "Building React application..."
npm run build
print_success "React application built"

# Create downloads directory
print_status "Creating downloads directory..."
mkdir -p "$DOWNLOADS_DIR"
print_success "Downloads directory created at: $DOWNLOADS_DIR"

# Build for different platforms
echo ""
echo "🏗️  Building for all platforms..."
echo ""

# Build for macOS
if [[ "$OSTYPE" == "darwin"* ]]; then
    print_status "Building for macOS..."
    npm run dist-mac
    
    # Copy macOS builds to downloads directory
    if [ -d "dist" ]; then
        cp dist/*.dmg "$DOWNLOADS_DIR/" 2>/dev/null || true
        cp dist/mac/*.zip "$DOWNLOADS_DIR/" 2>/dev/null || true
        print_success "macOS builds copied to downloads directory"
    fi
else
    print_warning "Skipping macOS build (not running on macOS)"
fi

# Build for Windows (if wine is available or running on Windows)
if command_exists wine || [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    print_status "Building for Windows..."
    npm run dist-win
    
    # Copy Windows builds to downloads directory
    if [ -d "dist" ]; then
        cp dist/*.exe "$DOWNLOADS_DIR/" 2>/dev/null || true
        cp dist/win*/*.zip "$DOWNLOADS_DIR/" 2>/dev/null || true
        print_success "Windows builds copied to downloads directory"
    fi
else
    print_warning "Skipping Windows build (wine not available and not running on Windows)"
fi

# Build for Linux
if [[ "$OSTYPE" == "linux"* ]] || [[ "$OSTYPE" == "darwin"* ]]; then
    print_status "Building for Linux..."
    npm run dist-linux
    
    # Copy Linux builds to downloads directory
    if [ -d "dist" ]; then
        cp dist/*.AppImage "$DOWNLOADS_DIR/" 2>/dev/null || true
        cp dist/*.deb "$DOWNLOADS_DIR/" 2>/dev/null || true
        cp dist/*.rpm "$DOWNLOADS_DIR/" 2>/dev/null || true
        print_success "Linux builds copied to downloads directory"
    fi
else
    print_warning "Skipping Linux build (not supported on this platform)"
fi

# Create build info file
print_status "Creating build information file..."
cat > "$DOWNLOADS_DIR/build-info.json" << EOF
{
  "buildDate": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "version": "1.0.0",
  "platform": "$OSTYPE",
  "nodeVersion": "$(node --version)",
  "npmVersion": "$(npm --version)",
  "files": $(ls -la "$DOWNLOADS_DIR" | grep -E '\.(dmg|exe|AppImage|deb|rpm|zip)$' | wc -l || echo 0)
}
EOF

# List built files
print_status "Listing built files:"
if [ "$(ls -A $DOWNLOADS_DIR 2>/dev/null)" ]; then
    ls -lh "$DOWNLOADS_DIR"
else
    print_warning "No build files found in downloads directory"
fi

echo ""
print_success "Build process completed!"
echo ""
print_status "Built files are available in: $DOWNLOADS_DIR"
print_status "You can now start the backend server to serve downloads"
echo ""
echo "📋 Next steps:"
echo "   1. Start the backend server: cd backend && python app.py"
echo "   2. Start the web app: cd frontend/onboarding-web && npm start"
echo "   3. Visit the download page in your web browser"
echo ""
print_success "🎉 Time Tracker build complete!"
