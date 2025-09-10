#!/usr/bin/env python3
"""
API Compliance Test Suite
Tests all APIs against the specifications in the provided documentation files.
"""

import requests
import json
import time
import sys
from datetime import datetime, timedelta

# Base URL for the API
BASE_URL = "http://localhost:5001/api/v1"

class APITester:
    def __init__(self):
        self.access_token = None
        self.employee_id = None
        self.project_id = None
        self.task_id = None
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
    
    def make_request(self, method, endpoint, data=None, headers=None, params=None, retries=2):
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
                    timeout=15  # Increased timeout
                )
                return response
            except Exception as e:
                if attempt == retries:  # Last attempt
                    print(f"Request error after {retries + 1} attempts: {e}")
                    return None
                else:
                    time.sleep(0.5)  # Wait before retry
        return None
    
    def test_employee_api(self):
        """Test Employee API as per employee_api_info.txt"""
        print("\n=== Testing Employee API ===")
        
        # Test 1: Create Employee - use unique email with timestamp
        timestamp = int(time.time())
        employee_data = {
            "name": "Test Employee",
            "email": f"test{timestamp}@example.com",
            "teamId": "test_team_123",
            "sharedSettingsId": "test_settings_123"
        }
        
        response = self.make_request('POST', '/employee', employee_data)
        if response and response.status_code == 201:
            data = response.json()
            self.employee_id = data.get('id')
            required_fields = ['id', 'name', 'email', 'teamId', 'sharedSettingsId', 
                             'accountId', 'identifier', 'type', 'organizationId', 
                             'projects', 'deactivated', 'invited', 'createdAt']
            
            has_all_fields = all(field in data for field in required_fields)
            self.log_test("Create Employee", has_all_fields and data['email'] == employee_data['email'],
                         f"Created employee ID: {self.employee_id}")
        else:
            self.log_test("Create Employee", False, 
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 2: Get Employee by ID
        if self.employee_id:
            response = self.make_request('GET', f'/employee/{self.employee_id}')
            if response and response.status_code == 200:
                data = response.json()
                self.log_test("Get Employee by ID", data['id'] == self.employee_id)
            else:
                self.log_test("Get Employee by ID", False, 
                             f"Status: {response.status_code if response else 'No response'}")
        
        # Test 3: List All Employees
        response = self.make_request('GET', '/employee')
        if response and response.status_code == 200:
            data = response.json()
            self.log_test("List All Employees", isinstance(data, list))
        else:
            self.log_test("List All Employees", False,
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 4: Update Employee
        if self.employee_id:
            # Use timestamp to avoid email conflicts
            timestamp = int(time.time())
            update_data = {
                "name": "Updated Test Employee",
                "email": f"updated{timestamp}@example.com",
                "teamId": "test_team_123",
                "title": "Software Engineer",
                "sharedSettingsId": "test_settings_123",
                "accountId": "test_account_123",
                "projects": []
            }
            
            response = self.make_request('PUT', f'/employee/{self.employee_id}', update_data)
            if response and response.status_code == 200:
                data = response.json()
                self.log_test("Update Employee", 
                             data['name'] == update_data['name'] and 'title' in data)
            else:
                self.log_test("Update Employee", False,
                             f"Status: {response.status_code if response else 'No response'}")
        
        # Test 5: Deactivate Employee
        if self.employee_id:
            response = self.make_request('GET', f'/employee/deactivate/{self.employee_id}')
            if response and response.status_code == 200:
                data = response.json()
                expected_msg = "Employee deactivated successfully"
                self.log_test("Deactivate Employee", 
                             data.get('message') == expected_msg and data.get('id') == self.employee_id)
            else:
                self.log_test("Deactivate Employee", False,
                             f"Status: {response.status_code if response else 'No response'}")
    
    def test_project_api(self):
        """Test Project API as per project_api_info.txt"""
        print("\n=== Testing Project API ===")
        
        # Test 1: Create Project
        project_data = {
            "name": "Test Project",
            "description": "Test project description",
            "employees": ["test_emp_1", "test_emp_2"],
            "statuses": ["To Do", "In progress", "Done"],
            "priorities": ["low", "medium", "high"],
            "billable": True,
            "payroll": {
                "billRate": 25,
                "overtimeBillrate": 55
            }
        }
        
        response = self.make_request('POST', '/project', project_data)
        if response and response.status_code == 201:
            data = response.json()
            self.project_id = data.get('id')
            required_fields = ['id', 'archived', 'statuses', 'priorities', 'billable', 
                             'payroll', 'name', 'employees', 'creatorId', 'organizationId', 
                             'teams', 'createdAt']
            
            has_all_fields = all(field in data for field in required_fields)
            self.log_test("Create Project", has_all_fields and data['name'] == project_data['name'],
                         f"Created project ID: {self.project_id}")
        else:
            self.log_test("Create Project", False,
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 2: Get Project by ID
        if self.project_id:
            response = self.make_request('GET', f'/project/{self.project_id}')
            if response and response.status_code == 200:
                data = response.json()
                self.log_test("Get Project by ID", data['id'] == self.project_id)
            else:
                self.log_test("Get Project by ID", False,
                             f"Status: {response.status_code if response else 'No response'}")
        
        # Test 3: List All Projects
        response = self.make_request('GET', '/project')
        if response and response.status_code == 200:
            data = response.json()
            self.log_test("List All Projects", isinstance(data, list))
        else:
            self.log_test("List All Projects", False,
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 4: Update Project
        if self.project_id:
            update_data = {
                "id": self.project_id,
                "name": "Updated Test Project",
                "description": "Updated project description",
                "employees": ["test_emp_1"],
                "statuses": ["To Do", "In progress", "Done"],
                "priorities": ["low", "medium", "high"],
                "billable": True,
                "deadline": int((datetime.now() + timedelta(days=30)).timestamp() * 1000),
                "payroll": {
                    "billRate": 30,
                    "overtimeBillrate": 60
                },
                "archived": False,
                "screenshotSettings": {
                    "screenshotEnabled": False
                }
            }
            
            response = self.make_request('PUT', f'/project/{self.project_id}', update_data)
            if response and response.status_code == 200:
                data = response.json()
                self.log_test("Update Project", data['name'] == update_data['name'])
            else:
                self.log_test("Update Project", False,
                             f"Status: {response.status_code if response else 'No response'}")
        
        # Test 5: Delete Project
        if self.project_id:
            response = self.make_request('DELETE', f'/project/{self.project_id}')
            if response and response.status_code == 200:
                data = response.json()
                self.log_test("Delete Project", data['id'] == self.project_id)
                # Reset project_id since it's deleted
                self.project_id = None
            else:
                self.log_test("Delete Project", False,
                             f"Status: {response.status_code if response else 'No response'}")
    
    def test_task_api(self):
        """Test Task API as per task_api_info.txt"""
        print("\n=== Testing Task API ===")
        
        # First create a project to use for tasks
        if not self.project_id:
            project_data = {
                "name": "Test Project for Tasks",
                "description": "Test project for task testing",
                "employees": [],
                "statuses": ["To Do", "In progress", "Done"],
                "priorities": ["low", "medium", "high"],
                "billable": True,
                "payroll": {"billRate": 25, "overtimeBillrate": 55}
            }
            response = self.make_request('POST', '/project', project_data)
            if response and response.status_code == 201:
                self.project_id = response.json().get('id')
        
        # Test 1: Create Task
        task_data = {
            "name": "Test Task",
            "projectId": self.project_id,
            "employees": ["test_emp_1"],
            "description": "Test task description",
            "status": "To Do",
            "billable": True,
            "payroll": {
                "billRate": 1,
                "overtimeBillRate": 1
            }
        }
        
        response = self.make_request('POST', '/task', task_data)
        if response and response.status_code == 201:
            data = response.json()
            self.task_id = data.get('id')
            required_fields = ['id', 'status', 'priority', 'billable', 'name', 
                             'projectId', 'employees', 'description', 'creatorId',
                             'organizationId', 'teams', 'createdAt']
            
            has_all_fields = all(field in data for field in required_fields)
            self.log_test("Create Task", has_all_fields and data['name'] == task_data['name'],
                         f"Created task ID: {self.task_id}")
        else:
            self.log_test("Create Task", False,
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 2: Get Task by ID
        if self.task_id:
            response = self.make_request('GET', f'/task/{self.task_id}')
            if response and response.status_code == 200:
                data = response.json()
                self.log_test("Get Task by ID", data['id'] == self.task_id)
            else:
                self.log_test("Get Task by ID", False,
                             f"Status: {response.status_code if response else 'No response'}")
        
        # Test 3: List All Tasks
        response = self.make_request('GET', '/task')
        if response and response.status_code == 200:
            data = response.json()
            self.log_test("List All Tasks", isinstance(data, list))
        else:
            self.log_test("List All Tasks", False,
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 4: Update Task
        if self.task_id:
            update_data = {
                "name": "Updated Test Task",
                "employees": ["test_emp_1"],
                "status": "In Progress",
                "priority": "high",
                "billable": False
            }
            
            response = self.make_request('PUT', f'/task/{self.task_id}', update_data)
            if response and response.status_code == 200:
                data = response.json()
                self.log_test("Update Task", 
                             data['name'] == update_data['name'] and
                             data['status'] == update_data['status'] and
                             data['priority'] == update_data['priority'])
            else:
                self.log_test("Update Task", False,
                             f"Status: {response.status_code if response else 'No response'}")
        
        # Test 5: Delete Task
        if self.task_id:
            response = self.make_request('DELETE', f'/task/{self.task_id}')
            if response and response.status_code == 200:
                data = response.json()
                self.log_test("Delete Task", data['id'] == self.task_id)
                # Reset task_id since it's deleted
                self.task_id = None
            else:
                self.log_test("Delete Task", False,
                             f"Status: {response.status_code if response else 'No response'}")
    
    def test_analytics_api(self):
        """Test Analytics API as per time_api_info.txt and screenshot_api_info.txt"""
        print("\n=== Testing Analytics API ===")
        
        # Test 1: Analytics Window
        start_time = int((datetime.now() - timedelta(days=7)).timestamp() * 1000)
        end_time = int(datetime.now().timestamp() * 1000)
        
        params = {
            'start': start_time,
            'end': end_time
        }
        
        response = self.make_request('GET', '/analytics/window', params=params)
        if response and response.status_code == 200:
            data = response.json()
            self.log_test("Analytics Window", isinstance(data, list))
        else:
            self.log_test("Analytics Window", False,
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 2: Project Time Analytics
        response = self.make_request('GET', '/analytics/project-time', params=params)
        if response and response.status_code == 200:
            data = response.json()
            # Should return list of income objects
            is_valid = isinstance(data, list)
            if data and len(data) > 0:
                is_valid = is_valid and 'income' in data[0]
            self.log_test("Analytics Project Time", is_valid)
        else:
            self.log_test("Analytics Project Time", False,
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 3: Screenshot Analytics
        response = self.make_request('GET', '/analytics/screenshot', params=params)
        # Should return no content (204)
        self.log_test("Analytics Screenshot", response and response.status_code == 204)
        
        # Test 4: Screenshot Paginate
        response = self.make_request('GET', '/analytics/screenshot-paginate', params=params)
        if response and response.status_code == 200:
            data = response.json()
            required_fields = ['data', 'next']
            has_fields = all(field in data for field in required_fields)
            # Data should be list of objects with 'link' field
            data_valid = isinstance(data['data'], list)
            self.log_test("Analytics Screenshot Paginate", has_fields and data_valid)
        else:
            self.log_test("Analytics Screenshot Paginate", False,
                         f"Status: {response.status_code if response else 'No response'}")
        
        # Test 5: Delete Screenshot (requires screenshot ID)
        # This is a placeholder test since we need actual screenshot data
        fake_screenshot_id = "test_screenshot_123"
        response = self.make_request('DELETE', f'/analytics/screenshot/{fake_screenshot_id}', retries=3)
        # Should return 404 for non-existent screenshot
        passed = response and response.status_code == 404
        self.log_test("Delete Screenshot", passed,
                     f"Status: {response.status_code if response else 'No response'}")
    
    def test_missing_parameters(self):
        """Test API error handling for missing required parameters"""
        print("\n=== Testing Error Handling ===")
        
        # Test missing parameters for analytics endpoints with extra retries
        response = self.make_request('GET', '/analytics/window', retries=3)
        passed = response and response.status_code == 400
        self.log_test("Analytics Window - Missing Parameters", passed,
                     f"Status: {response.status_code if response else 'No response'}")
        
        response = self.make_request('GET', '/analytics/project-time', retries=3)
        passed = response and response.status_code == 400
        self.log_test("Analytics Project Time - Missing Parameters", passed,
                     f"Status: {response.status_code if response else 'No response'}")
        
        response = self.make_request('GET', '/analytics/screenshot', retries=3)
        passed = response and response.status_code == 400
        self.log_test("Analytics Screenshot - Missing Parameters", passed,
                     f"Status: {response.status_code if response else 'No response'}")
        
        response = self.make_request('GET', '/analytics/screenshot-paginate', retries=3)
        passed = response and response.status_code == 400
        self.log_test("Analytics Screenshot Paginate - Missing Parameters", passed,
                     f"Status: {response.status_code if response else 'No response'}")
        
        # Test 404 for non-existent resources with extra retries
        response = self.make_request('GET', '/employee/nonexistent_id', retries=3)
        passed = response and response.status_code == 404
        self.log_test("Employee Not Found", passed,
                     f"Status: {response.status_code if response else 'No response'}")
        
        response = self.make_request('GET', '/project/nonexistent_id', retries=3)
        passed = response and response.status_code == 404
        self.log_test("Project Not Found", passed,
                     f"Status: {response.status_code if response else 'No response'}")
    
    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting API Compliance Tests")
        print("=" * 50)
        
        # Test if server is running
        try:
            response = requests.get(f"{BASE_URL.replace('/api/v1', '')}/")
            if response.status_code != 200:
                print("❌ Server is not running or not accessible")
                print(f"   Please ensure the Flask server is running on {BASE_URL}")
                return
        except:
            print("❌ Cannot connect to server")
            print(f"   Please ensure the Flask server is running on {BASE_URL}")
            return
        
        # Run test suites
        self.test_employee_api()
        self.test_project_api()
        self.test_task_api()
        self.test_analytics_api()
        self.test_missing_parameters()
        
        # Print summary
        print("\n" + "=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['passed'])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n❌ Failed Tests:")
            for result in self.test_results:
                if not result['passed']:
                    print(f"   - {result['test']}: {result['details']}")
        
        return failed_tests == 0

if __name__ == "__main__":
    tester = APITester()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All tests passed! API is compliant with specifications.")
        sys.exit(0)
    else:
        print("\n⚠️  Some tests failed. Please check the API implementation.")
        sys.exit(1)
