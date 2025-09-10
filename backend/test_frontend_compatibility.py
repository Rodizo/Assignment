#!/usr/bin/env python3
"""
Frontend-Backend API Compatibility Test
Tests whether frontend API calls are compatible with backend implementation.
"""

import requests
import json
import time
import sys
from datetime import datetime, timedelta

# Base URL for the API
BASE_URL = "http://localhost:5001/api/v1"

class FrontendCompatibilityTester:
    def __init__(self):
        self.access_token = None
        self.employee_id = None
        self.test_results = []
        
    def log_test(self, test_name, passed, details=""):
        """Log test results"""
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status}: {test_name}")
        if details:
            print(f"   {details}")
        self.test_results.append({
            'test': test_name,
            'passed': passed,
            'details': details
        })
    
    def make_request(self, method, endpoint, data=None, headers=None, params=None, retries=3):
        """Make HTTP request with proper error handling and retries"""
        url = f"{BASE_URL}{endpoint}"
        if headers is None:
            headers = {}
        
        if self.access_token:
            headers['Authorization'] = f'Bearer {self.access_token}'
        headers['Content-Type'] = 'application/json'
        
        for attempt in range(retries + 1):
            try:
                response = requests.request(
                    method=method,
                    url=url,
                    json=data,
                    headers=headers,
                    params=params,
                    timeout=20  # Increased timeout
                )
                return response
            except Exception as e:
                if attempt == retries:  # Last attempt
                    print(f"Request error after {retries + 1} attempts: {e}")
                    return None
                else:
                    time.sleep(1)  # Wait longer before retry
        return None

    def test_login_compatibility(self):
        """Test Login component API compatibility"""
        print("\n=== Testing Login Component ===")
        
        # Frontend calls: POST /auth/login with { email, password }
        login_data = {
            "email": "test@example.com",
            "password": "test123"
        }
        
        response = self.make_request('POST', '/auth/login', login_data)
        
        if response:
            if response.status_code == 401:
                # Expected for invalid credentials
                self.log_test("Login Endpoint Exists", True, "Returns 401 for invalid credentials (expected)")
            elif response.status_code == 200:
                data = response.json()
                has_token = 'access_token' in data
                has_employee = 'employee' in data
                self.log_test("Login Response Format", has_token and has_employee,
                             f"Has access_token: {has_token}, Has employee: {has_employee}")
                if has_token:
                    self.access_token = data['access_token']
                    self.employee_id = data.get('employee', {}).get('id')
            else:
                self.log_test("Login Endpoint", False, f"Unexpected status: {response.status_code}")
        else:
            self.log_test("Login Endpoint", False, "No response")

    def test_dashboard_compatibility(self):
        """Test Dashboard component API compatibility"""
        print("\n=== Testing Dashboard Component ===")
        
        # Create a test employee first
        employee_data = {
            "name": "Test Employee",
            "email": f"test{int(time.time())}@example.com"
        }
        
        response = self.make_request('POST', '/employee', employee_data)
        if response and response.status_code == 201:
            employee = response.json()
            self.employee_id = employee.get('id')
            
            # Frontend calls: GET /employee/{employee.id}/projects
            response = self.make_request('GET', f'/employee/{self.employee_id}/projects')
            
            if response:
                if response.status_code == 200:
                    data = response.json()
                    self.log_test("Employee Projects Endpoint", isinstance(data, list),
                                 f"Returns list: {isinstance(data, list)}")
                else:
                    self.log_test("Employee Projects Endpoint", False, 
                                 f"Status: {response.status_code}")
            else:
                self.log_test("Employee Projects Endpoint", False, "No response")
        else:
            self.log_test("Employee Projects Endpoint", False, "Could not create test employee")

    def test_timer_compatibility(self):
        """Test Timer component API compatibility"""
        print("\n=== Testing Timer Component ===")
        
        # Frontend calls: POST /analytics/window for saving time entries
        time_entry_data = {
            "type": "manual",
            "start": int((datetime.now() - timedelta(hours=1)).timestamp() * 1000),
            "end": int(datetime.now().timestamp() * 1000),
            "projectId": "test_project_123",
            "taskId": "test_task_123",
            "billable": True,
            "user": "Test User",
            "computer": "TestMachine",
            "hwid": "test_hwid",
            "os": "darwin",
            "osVersion": "13.0",
            "name": "Test Employee"
        }
        
        response = self.make_request('POST', '/analytics/window', time_entry_data)
        
        if response:
            if response.status_code == 201:
                self.log_test("Time Entry Creation", True, "Successfully created time entry")
            else:
                self.log_test("Time Entry Creation", False, f"Status: {response.status_code}")
        else:
            self.log_test("Time Entry Creation", False, "No response")

    def test_activity_history_compatibility(self):
        """Test ActivityHistory component API compatibility"""
        print("\n=== Testing ActivityHistory Component ===")
        
        # Frontend calls: GET /analytics/window?start=...&end=...
        start_time = int((datetime.now() - timedelta(days=7)).timestamp() * 1000)
        end_time = int(datetime.now().timestamp() * 1000)
        
        params = {
            'start': start_time,
            'end': end_time
        }
        
        response = self.make_request('GET', '/analytics/window', params=params)
        
        if response:
            if response.status_code == 200:
                data = response.json()
                self.log_test("Analytics Window GET", isinstance(data, list),
                             f"Returns list: {isinstance(data, list)}")
            else:
                self.log_test("Analytics Window GET", False, f"Status: {response.status_code}")
        else:
            self.log_test("Analytics Window GET", False, "No response")
        
        # Frontend calls: GET /analytics/screenshot?start=...&end=...
        response = self.make_request('GET', '/analytics/screenshot', params=params)
        
        if response:
            if response.status_code in [200, 204]:
                self.log_test("Analytics Screenshot GET", True, f"Status: {response.status_code}")
            else:
                self.log_test("Analytics Screenshot GET", False, f"Status: {response.status_code}")
        else:
            self.log_test("Analytics Screenshot GET", False, "No response")

    def test_screenshot_manager_compatibility(self):
        """Test ScreenshotManager component API compatibility"""
        print("\n=== Testing ScreenshotManager Component ===")
        
        # Frontend calls: POST /analytics/screenshot
        screenshot_data = {
            "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD...",
            "timestamp": int(datetime.now().timestamp() * 1000),
            "projectId": "test_project_123",
            "employeeId": self.employee_id or "test_employee_123"
        }
        
        response = self.make_request('POST', '/analytics/screenshot', screenshot_data)
        
        if response:
            if response.status_code == 201:
                self.log_test("Screenshot Upload", True, "Successfully uploaded screenshot")
            else:
                self.log_test("Screenshot Upload", False, f"Status: {response.status_code}")
        else:
            self.log_test("Screenshot Upload", False, "No response")

    def test_download_endpoints_compatibility(self):
        """Test download endpoints from onboarding-web"""
        print("\n=== Testing Download Endpoints ===")
        
        # Frontend calls various download endpoints
        download_endpoints = [
            '/downloads/latest/mac',
            '/downloads/latest/windows', 
            '/downloads/latest/linux',
            '/downloads/track'
        ]
        
        for endpoint in download_endpoints:
            response = self.make_request('GET', endpoint)
            
            if response:
                # Downloads might return 404 if files don't exist, which is expected
                if response.status_code in [200, 404]:
                    self.log_test(f"Download Endpoint {endpoint}", True, 
                                 f"Status: {response.status_code}")
                else:
                    self.log_test(f"Download Endpoint {endpoint}", False,
                                 f"Status: {response.status_code}")
            else:
                self.log_test(f"Download Endpoint {endpoint}", False, "No response")

    def run_compatibility_tests(self):
        """Run all frontend-backend compatibility tests"""
        print("🔗 Starting Frontend-Backend Compatibility Tests")
        print("=" * 60)
        
        # Test if server is running
        try:
            response = requests.get(f"{BASE_URL.replace('/api/v1', '')}/")
            if response.status_code != 200:
                print("❌ Server is not running or not accessible")
                return
        except:
            print("❌ Cannot connect to server")
            return
        
        # Run compatibility tests
        self.test_login_compatibility()
        self.test_dashboard_compatibility()
        self.test_timer_compatibility()
        self.test_activity_history_compatibility()
        self.test_screenshot_manager_compatibility()
        self.test_download_endpoints_compatibility()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 FRONTEND-BACKEND COMPATIBILITY SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['passed'])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Compatibility Tests: {total_tests}")
        print(f"✅ Compatible: {passed_tests}")
        print(f"❌ Incompatible: {failed_tests}")
        print(f"Compatibility Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n❌ Compatibility Issues:")
            for result in self.test_results:
                if not result['passed']:
                    print(f"   - {result['test']}: {result['details']}")
        
        return failed_tests == 0

if __name__ == "__main__":
    tester = FrontendCompatibilityTester()
    success = tester.run_compatibility_tests()
    
    if success:
        print("\n🎉 All frontend API calls are compatible with backend!")
        sys.exit(0)
    else:
        print("\n⚠️  Some frontend API calls are incompatible with backend.")
        sys.exit(1)
