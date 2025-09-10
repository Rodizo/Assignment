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
      const response = await fetch(`${apiBaseUrl}/auth/verify-onboarding-token`, {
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
      
      const response = await fetch(`${apiBaseUrl}/auth/login`, {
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
      
      const response = await fetch(`${apiBaseUrl}/auth/change-password`, {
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
    window.history.pushState({}, '', '?page=download');
  };

  const goToHomePage = () => {
    setCurrentPage('home');
    window.history.pushState({}, '', '/');
  };

  // Render download page if requested
  if (currentPage === 'download') {
    return <DownloadPage onBack={goToHomePage} />;
  }

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>Welcome to Time Tracker</h1>
          <p>Complete your setup to start tracking time</p>
          <nav className="nav-menu">
            <button 
              onClick={goToHomePage} 
              className={`nav-button ${currentPage === 'home' ? 'active' : ''}`}
            >
              Home
            </button>
            <button 
              onClick={goToDownloadPage} 
              className={`nav-button ${currentPage === 'download' ? 'active' : ''}`}
            >
              Download App
            </button>
          </nav>
        </header>

        {!isVerified ? (
          <div className="verification-section">
            <h2>Verify Your Account</h2>
            <p>Please enter your email to verify your account and download the Time Tracker app.</p>
            
            <form onSubmit={handleVerification} className="verification-form">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>
              
              <button type="submit" disabled={loading} className="verify-button">
                {loading ? 'Verifying...' : 'Verify Account'}
              </button>
              
              {error && <div className="error-message">{error}</div>}
            </form>
          </div>
        ) : (
          <div className="success-section">
            <div className="success-icon">✅</div>
            <h2>Account Verified!</h2>
            <p>Welcome, {name || email}! Your account has been successfully verified.</p>
            
            <div className="download-section">
              <h3>Download Time Tracker App</h3>
              <p>Click the button below to access our comprehensive download page with options for all platforms.</p>
              
              <button onClick={goToDownloadPage} className="download-button">
                📱 View All Downloads
              </button>
              
              <div className="quick-download">
                <h4>Quick Downloads:</h4>
                <div className="quick-download-buttons">
                  <button 
                    onClick={() => window.open('http://localhost:5001/api/v1/downloads/latest/mac', '_blank')} 
                    className="platform-button mac-button"
                  >
                    🍎 macOS
                  </button>
                  <button 
                    onClick={() => window.open('http://localhost:5001/api/v1/downloads/latest/windows', '_blank')} 
                    className="platform-button windows-button"
                  >
                    🪟 Windows
                  </button>
                  <button 
                    onClick={() => window.open('http://localhost:5001/api/v1/downloads/latest/linux', '_blank')} 
                    className="platform-button linux-button"
                  >
                    🐧 Linux
                  </button>
                </div>
              </div>
              
              <div className="instructions">
                <h4>Next Steps:</h4>
                <ol>
                  <li>Download and install the Time Tracker app for your platform</li>
                  <li>Launch the app and log in with your credentials: {email}</li>
                  <li>Select your assigned projects and start tracking time</li>
                  <li>The app will automatically take screenshots during work sessions</li>
                  <li>View your productivity analytics in the app dashboard</li>
                </ol>
              </div>
              
              <div className="support">
                <p>Need help? Contact our support team at <a href="mailto:support@mercor.com">support@mercor.com</a></p>
              </div>
            </div>
          </div>
        )}
        
        <footer className="footer">
          <p>&copy; 2025 Mercor. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
