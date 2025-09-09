import React, { useState, useEffect } from 'react';
import DownloadPage from './components/DownloadPage';
import './App.css';

function App() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState('home'); // 'home' or 'download'

  useEffect(() => {
    // Check if coming from email verification link
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    const tokenParam = urlParams.get('token');
    const page = urlParams.get('page');
    
    if (page === 'download') {
      setCurrentPage('download');
    }
    
    if (emailParam && tokenParam) {
      setEmail(emailParam);
      setIsVerified(true);
    }
  }, []);

  const handleVerification = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // In a real app, you would verify the email/token here
      // For demo purposes, we'll just simulate success
      setTimeout(() => {
        setIsVerified(true);
        setLoading(false);
      }, 1000);
    } catch (err) {
      setError('Verification failed. Please try again.');
      setLoading(false);
    }
  };

  const goToDownloadPage = () => {
    setCurrentPage('download');
    // Update URL without page reload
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
