import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import PasswordChangePage from './components/PasswordChangePage';
import DownloadPage from './components/DownloadPage';
import './App.css';

function App() {
  const [currentStep, setCurrentStep] = useState('login'); // 'login', 'password-change', 'download', 'complete'
  const [employee, setEmployee] = useState(null);
  const [token, setToken] = useState(null);
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);
  const [onboardingToken, setOnboardingToken] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBaseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5001';

  useEffect(() => {
    // Check if coming from email onboarding link
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    const tokenParam = urlParams.get('token');
    
    if (emailParam && tokenParam) {
      setOnboardingToken(tokenParam);
      verifyOnboardingToken(tokenParam);
    }
  }, []);

  const verifyOnboardingToken = async (token) => {
    try {
      setLoading(true);
      const response = await fetch(`${apiBaseUrl}/api/v1/auth/verify-onboarding-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();
      if (data.valid) {
        setEmployee(data.employee);
        setCurrentStep('login');
      } else {
        setError('Invalid or expired onboarding link. Please contact your administrator.');
      }
    } catch (err) {
      setError('Failed to verify onboarding token. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (email, password) => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${apiBaseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setEmployee(data.employee);
        setToken(data.access_token);
        setRequiresPasswordChange(data.requires_password_change);
        
        // Store token in localStorage for download functionality
        localStorage.setItem('access_token', data.access_token);
        
        if (data.requires_password_change) {
          setCurrentStep('password-change');
        } else {
          setCurrentStep('download');
        }
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Failed to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (currentPassword, newPassword) => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${apiBaseUrl}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setEmployee(data.employee);
        setRequiresPasswordChange(false);
        setCurrentStep('download');
      } else {
        setError(data.message || 'Password change failed');
      }
    } catch (err) {
      setError('Failed to change password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingComplete = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/employee/${employee.id}/complete-onboarding`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setCurrentStep('complete');
      }
    } catch (err) {
      console.error('Failed to mark onboarding as complete:', err);
      // Continue anyway as this is not critical
      setCurrentStep('complete');
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'login':
        return (
          <LoginPage
            onLogin={handleLogin}
            loading={loading}
            error={error}
            employee={employee}
            setError={setError}
          />
        );
      
      case 'password-change':
        return (
          <PasswordChangePage
            onPasswordChange={handlePasswordChange}
            loading={loading}
            error={error}
            employee={employee}
            setError={setError}
          />
        );
      
      case 'download':
        return (
          <DownloadPage
            employee={employee}
            onComplete={handleOnboardingComplete}
            loading={loading}
            error={error}
          />
        );
      
      case 'complete':
        return (
          <div className="completion-page">
            <div className="success-message">
              <h2>🎉 Onboarding Complete!</h2>
              <p>Welcome to Time Tracker, {employee?.name}!</p>
              <p>You can now use the downloaded app to start tracking your time.</p>
              <div className="next-steps">
                <h3>Next Steps:</h3>
                <ul>
                  <li>Open the Time Tracker app on your Mac</li>
                  <li>Log in with your email and new password</li>
                  <li>Start tracking your time on projects</li>
                </ul>
              </div>
            </div>
          </div>
        );
      
      default:
        return <div>Loading...</div>;
    }
  };

  if (loading && !currentStep) {
    return (
      <div className="App">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Verifying your invitation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>Time Tracker Onboarding</h1>
          <div className="progress-indicator">
            <div className={`step ${currentStep === 'login' ? 'active' : currentStep !== 'login' ? 'completed' : ''}`}>
              <span className="step-number">1</span>
              <span className="step-label">Login</span>
            </div>
            {requiresPasswordChange && (
              <div className={`step ${currentStep === 'password-change' ? 'active' : currentStep === 'download' || currentStep === 'complete' ? 'completed' : ''}`}>
                <span className="step-number">2</span>
                <span className="step-label">Change Password</span>
              </div>
            )}
            <div className={`step ${currentStep === 'download' ? 'active' : currentStep === 'complete' ? 'completed' : ''}`}>
              <span className="step-number">{requiresPasswordChange ? '3' : '2'}</span>
              <span className="step-label">Download App</span>
            </div>
            <div className={`step ${currentStep === 'complete' ? 'active' : ''}`}>
              <span className="step-number">{requiresPasswordChange ? '4' : '3'}</span>
              <span className="step-label">Complete</span>
            </div>
          </div>
        </header>

        {renderCurrentStep()}
      </div>
    </div>
  );
}

export default App;
