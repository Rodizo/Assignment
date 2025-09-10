import React, { useState, useEffect } from 'react';
import './DownloadPage.css';

const DownloadPage = ({ employee, onComplete, loading, error }) => {
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [systemCompatible, setSystemCompatible] = useState(true);

  useEffect(() => {
    // Check if user is on Mac
    const userAgent = navigator.userAgent.toLowerCase();
    const isMac = userAgent.includes('mac');
    setSystemCompatible(isMac);
  }, []);

  const handleDownload = async () => {
    if (!systemCompatible) {
      alert('This app is only available for Mac with Apple Silicon (M1/M2) processors.');
      return;
    }

    setDownloadStarted(true);
    
    try {
      // Get the JWT token from localStorage
      const token = localStorage.getItem('access_token');
      
      const response = await fetch('http://localhost:5001/api/v1/download/mac-app', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      // Create blob from response
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'Time-Tracker-Mac-M1.dmg';
      
      // Trigger download
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (error) {
      console.error('Download error:', error);
      alert('Download failed. Please try again or contact support.');
      setDownloadStarted(false);
    }
  };

  const handleCompleteOnboarding = () => {
    onComplete();
  };

  return (
    <div className="download-page">
      <div className="card">
        <h2>Download Time Tracker</h2>
        <p>You're almost ready! Download the Time Tracker app to start tracking your time.</p>
        
        <div className="employee-info">
          <p><strong>Welcome, {employee?.name}!</strong></p>
          <p>Your account is now set up and ready to use.</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {!systemCompatible && (
          <div className="warning-message">
            <h3>⚠️ System Requirements</h3>
            <p>The Time Tracker app is currently only available for Mac computers with Apple Silicon (M1/M2) processors.</p>
            <p>If you're using a different system, please contact your administrator for alternative options.</p>
          </div>
        )}

        {systemCompatible && (
          <>
            <div className="download-section">
              <div className="app-info">
                <div className="app-icon">📱</div>
                <div className="app-details">
                  <h3>Time Tracker for Mac</h3>
                  <p><strong>Version:</strong> 1.0.0</p>
                  <p><strong>Platform:</strong> Mac (Apple Silicon M1/M2)</p>
                  <p><strong>Size:</strong> ~80 MB</p>
                  <p><strong>Format:</strong> DMG Installer</p>
                </div>
              </div>

              {!downloadStarted ? (
                <button 
                  onClick={handleDownload}
                  className="btn btn-primary download-btn"
                  disabled={loading}
                >
                  📥 Download for Mac M1/M2
                </button>
              ) : (
                <div className="download-success">
                  <div className="success-icon">✅</div>
                  <p><strong>Download Started!</strong></p>
                  <p>The Time Tracker app is downloading to your Downloads folder.</p>
                </div>
              )}
            </div>

            {downloadStarted && (
              <div className="installation-instructions">
                <h3>Installation Instructions</h3>
                <ol>
                  <li>Open the downloaded <code>Time-Tracker-Mac-M1.dmg</code> file</li>
                  <li>Drag the Time Tracker app to your Applications folder</li>
                  <li>Open the app from your Applications folder</li>
                  <li>If prompted about security, go to System Preferences → Security & Privacy and click "Open Anyway"</li>
                  <li>Log in with your email and new password</li>
                </ol>

                <div className="system-requirements">
                  <h4>System Requirements</h4>
                  <ul>
                    <li>macOS 11.0 (Big Sur) or later</li>
                    <li>Apple Silicon (M1/M2) processor</li>
                    <li>At least 200 MB of free disk space</li>
                    <li>Internet connection for login and sync</li>
                  </ul>
                </div>

                <div className="login-credentials">
                  <h4>Your Login Credentials</h4>
                  <div className="credentials-box">
                    <p><strong>Email:</strong> {employee?.email}</p>
                    <p><strong>Password:</strong> Your new password (the one you just set)</p>
                  </div>
                </div>

                <button 
                  onClick={handleCompleteOnboarding}
                  className="btn btn-success"
                  disabled={loading}
                >
                  {loading ? 'Completing...' : 'Complete Onboarding'}
                </button>
              </div>
            )}
          </>
        )}

        <div className="help-section">
          <h3>Need Help?</h3>
          <ul>
            <li>Having trouble downloading? Try refreshing the page and downloading again</li>
            <li>Installation issues? Check our <a href="#" onClick={(e) => e.preventDefault()}>installation guide</a></li>
            <li>Can't log in to the app? Make sure you're using your new password</li>
            <li>Still need help? Contact your administrator</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DownloadPage;
