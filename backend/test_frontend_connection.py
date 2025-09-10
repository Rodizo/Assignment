#!/usr/bin/env python3
"""
Test the frontend connection by simulating what the frontend does
"""
import requests
import json
from datetime import datetime, timedelta

def test_frontend_flow():
    """Test the exact flow that the frontend ActivityHistory component uses"""
    base_url = "http://localhost:5001/api/v1"
    
    # Step 1: Login
    print("🔑 Testing login...")
    login_response = requests.post(f"{base_url}/auth/login", json={
        "email": "john@test.com",
        "password": "password123"
    })
    
    if login_response.status_code != 200:
        print(f"❌ Login failed: {login_response.status_code}")
        print(login_response.text)
        return False
    
    login_data = login_response.json()
    token = login_data["access_token"]
    employee = login_data["employee"]
    
    print(f"✅ Login successful!")
    print(f"   Employee: {employee['name']} ({employee['email']})")
    print(f"   Employee ID: {employee['id']}")
    print(f"   Projects: {len(employee.get('projects', []))} assigned")
    
    # Step 2: Test analytics endpoints (what ActivityHistory does)
    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
    
    # Use the time range from our sample data
    start_timestamp = 1757475000000  # From our sample data
    end_timestamp = 1757509200000    # From our sample data
    
    print(f"\n📊 Testing analytics endpoints...")
    print(f"   Time range: {datetime.fromtimestamp(start_timestamp/1000)} to {datetime.fromtimestamp(end_timestamp/1000)}")
    
    # Test time entries (window analytics)
    print("\n⏱️  Testing /analytics/window...")
    window_response = requests.get(
        f"{base_url}/analytics/window?start={start_timestamp}&end={end_timestamp}",
        headers=headers
    )
    
    if window_response.status_code == 200:
        time_entries = window_response.json()
        print(f"✅ Window analytics: {len(time_entries)} time entries")
        if time_entries:
            print(f"   First entry: {time_entries[0].get('note', 'No note')}")
    else:
        print(f"❌ Window analytics failed: {window_response.status_code}")
        print(window_response.text)
    
    # Test screenshots
    print("\n📸 Testing /analytics/screenshot...")
    screenshot_response = requests.get(
        f"{base_url}/analytics/screenshot?start={start_timestamp}&end={end_timestamp}",
        headers=headers
    )
    
    if screenshot_response.status_code == 200:
        screenshots = screenshot_response.json()
        print(f"✅ Screenshot analytics: {len(screenshots)} screenshots")
        if screenshots:
            print(f"   First screenshot app: {screenshots[0].get('app', 'Unknown app')}")
    else:
        print(f"❌ Screenshot analytics failed: {screenshot_response.status_code}")
        print(screenshot_response.text)
    
    print(f"\n🎉 Frontend connection test completed!")
    print(f"   Login: ✅ Working")
    print(f"   Window Analytics: {'✅ Working' if window_response.status_code == 200 else '❌ Failed'}")
    print(f"   Screenshot Analytics: {'✅ Working' if screenshot_response.status_code == 200 else '❌ Failed'}")
    
    if window_response.status_code == 200 and screenshot_response.status_code == 200:
        print(f"\n🚀 All systems are working! The frontend should be able to connect successfully.")
        print(f"   Make sure the frontend is pointing to: {base_url}")
        return True
    else:
        print(f"\n⚠️  Some issues found that need to be addressed.")
        return False

if __name__ == '__main__':
    test_frontend_flow()
