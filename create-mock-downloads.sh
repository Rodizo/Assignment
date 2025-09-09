#!/bin/bash

# Quick build script for development/testing
# This creates mock download files for testing

echo "📦 Creating mock download files for testing..."

# Create directories
mkdir -p backend/downloads

# Create mock files (small text files instead of actual builds)
cat > backend/downloads/Time-Tracker-1.0.0-x64.dmg << EOF
This is a mock macOS Intel DMG file for testing.
In production, this would be the actual built application.
File: Time-Tracker-1.0.0-x64.dmg
Platform: macOS Intel (x64)
Size: ~80 MB
EOF

cat > backend/downloads/Time-Tracker-1.0.0-arm64.dmg << EOF
This is a mock macOS Apple Silicon DMG file for testing.
In production, this would be the actual built application.
File: Time-Tracker-1.0.0-arm64.dmg
Platform: macOS Apple Silicon (ARM64)
Size: ~80 MB
EOF

cat > backend/downloads/Time-Tracker-Setup-1.0.0-x64.exe << EOF
This is a mock Windows 64-bit installer for testing.
In production, this would be the actual built application.
File: Time-Tracker-Setup-1.0.0-x64.exe
Platform: Windows 64-bit
Size: ~85 MB
EOF

cat > backend/downloads/Time-Tracker-Setup-1.0.0-ia32.exe << EOF
This is a mock Windows 32-bit installer for testing.
In production, this would be the actual built application.
File: Time-Tracker-Setup-1.0.0-ia32.exe
Platform: Windows 32-bit
Size: ~82 MB
EOF

cat > backend/downloads/Time-Tracker-1.0.0-x86_64.AppImage << EOF
This is a mock Linux AppImage for testing.
In production, this would be the actual built application.
File: Time-Tracker-1.0.0-x86_64.AppImage
Platform: Linux x86_64
Size: ~90 MB
EOF

cat > backend/downloads/Time-Tracker-1.0.0-amd64.deb << EOF
This is a mock Linux DEB package for testing.
In production, this would be the actual built application.
File: Time-Tracker-1.0.0-amd64.deb
Platform: Linux (Debian/Ubuntu)
Size: ~88 MB
EOF

cat > backend/downloads/Time-Tracker-1.0.0-x86_64.rpm << EOF
This is a mock Linux RPM package for testing.
In production, this would be the actual built application.
File: Time-Tracker-1.0.0-x86_64.rpm
Platform: Linux (Red Hat/Fedora)
Size: ~89 MB
EOF

# Create ZIP archives
cat > backend/downloads/Time-Tracker-1.0.0-mac-x64.zip << EOF
This is a mock macOS Intel ZIP file for testing.
EOF

cat > backend/downloads/Time-Tracker-1.0.0-mac-arm64.zip << EOF
This is a mock macOS Apple Silicon ZIP file for testing.
EOF

cat > backend/downloads/Time-Tracker-1.0.0-win-x64.zip << EOF
This is a mock Windows 64-bit ZIP file for testing.
EOF

cat > backend/downloads/Time-Tracker-1.0.0-win-ia32.zip << EOF
This is a mock Windows 32-bit ZIP file for testing.
EOF

# Create build info
cat > backend/downloads/build-info.json << EOF
{
  "buildDate": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "version": "1.0.0",
  "type": "mock",
  "platform": "$OSTYPE",
  "note": "These are mock files for testing the download system",
  "files": $(ls backend/downloads/ | grep -v build-info.json | wc -l | tr -d ' ')
}
EOF

echo "✅ Mock download files created:"
ls -la backend/downloads/

echo ""
echo "🚀 To test the download functionality:"
echo "1. Start the backend server: cd backend && python app.py"
echo "2. Start the web app: cd frontend/onboarding-web && npm start"
echo "3. Visit http://localhost:3000?page=download"
echo ""
echo "Note: These are mock files for testing. Run './build.sh' to create actual builds."
