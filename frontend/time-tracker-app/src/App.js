import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './App.css';

const API_BASE_URL = 'http://localhost:5001/api/v1';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const savedToken = localStorage.getItem('token');
    const savedEmployee = localStorage.getItem('employee');
    
    if (savedToken && savedEmployee) {
      setToken(savedToken);
      setEmployee(JSON.parse(savedEmployee));
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleLogin = (token, employeeData) => {
    setToken(token);
    setEmployee(employeeData);
    setIsAuthenticated(true);
    localStorage.setItem('token', token);
    localStorage.setItem('employee', JSON.stringify(employeeData));
  };

  const handleLogout = () => {
    setToken(null);
    setEmployee(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('employee');
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {!isAuthenticated ? (
        <Login onLogin={handleLogin} apiBaseUrl={API_BASE_URL} />
      ) : (
        <Dashboard 
          employee={employee} 
          token={token} 
          onLogout={handleLogout}
          apiBaseUrl={API_BASE_URL}
        />
      )}
    </div>
  );
}

export default App;
