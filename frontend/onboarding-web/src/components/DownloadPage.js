import React, { useState, useEffect } from 'react';
import './DownloadPage.css';

const DownloadPage = ({ onBack }) => {
  const [userPlatform, setUserPlatform] = useState('');
  const [downloadLinks, setDownloadLinks] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Detect user's platform
    const platform = detectPlatform();
    setUserPlatform(platform);
    
    // Set download links (you'll need to update these with your actual download URLs)
    setDownloadLinks({
      mac: {
        intel: 'http://localhost:5001/api/v1/downloads/Time-Tracker-1.0.0-x64.dmg',
        apple: 'http://localhost:5001/api/v1/downloads/Time-Tracker-1.0.0-arm64.dmg',
        zip: 'http://localhost:5001/api/v1/downloads/Time-Tracker-1.0.0-mac-x64.zip'
      },
      windows: {
        x64: 'http://localhost:5001/api/v1/downloads/Time-Tracker-Setup-1.0.0-x64.exe',
        x32: 'http://localhost:5001/api/v1/downloads/Time-Tracker-Setup-1.0.0-ia32.exe',
        zip: 'http://localhost:5001/api/v1/downloads/Time-Tracker-1.0.0-win-x64.zip'
      },
      linux: {
        appimage: 'http://localhost:5001/api/v1/downloads/Time-Tracker-1.0.0-x86_64.AppImage',
        deb: 'http://localhost:5001/api/v1/downloads/Time-Tracker-1.0.0-amd64.deb',
        rpm: 'http://localhost:5001/api/v1/downloads/Time-Tracker-1.0.0-x86_64.rpm'
      }
    });
  }, []);

  const detectPlatform = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('mac')) return 'mac';
    if (userAgent.includes('win')) return 'windows';
    if (userAgent.includes('linux')) return 'linux';
    return 'unknown';
  };

  const getRecommendedDownload = () => {
    switch (userPlatform) {
      case 'mac':
        // Detect Apple Silicon vs Intel
        const isAppleSilicon = navigator.userAgent.includes('Mac') && 
                              (navigator.userAgent.includes('arm') || 
                               navigator.userAgent.includes('Apple'));
        return {
          name: isAppleSilicon ? 'macOS (Apple Silicon)' : 'macOS (Intel)',
          url: isAppleSilicon ? downloadLinks.mac?.apple : downloadLinks.mac?.intel,
          size: '~80 MB',
          format: 'DMG'
        };
      case 'windows':
        return {
          name: 'Windows (64-bit)',
          url: downloadLinks.windows?.x64,
          size: '~85 MB',
          format: 'EXE Installer'
        };
      case 'linux':
        return {
          name: 'Linux (AppImage)',
          url: downloadLinks.linux?.appimage,
          size: '~90 MB',
          format: 'AppImage'
        };
      default:
        return null;
    }
  };

  const handleDownload = async (url, filename) => {
    setLoading(true);
    try {
      // For external URLs, directly open in new tab to trigger download
      if (url.startsWith('http')) {
        window.open(url, '_blank');
      } else {
        // Create a temporary link to trigger download
        const link = document.createElement('a');
        link.href = url;
        link.download = filename || '';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
      // Track download analytics if needed
      console.log(`Download started: ${filename}`);
      
      // Optional: Track download on backend
      try {
        await fetch('http://localhost:5001/api/v1/downloads/track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            platform: filename?.includes('mac') ? 'mac' : filename?.includes('win') ? 'windows' : 'linux',
            filename: filename,
            url: url
          })
        });
      } catch (trackError) {
        console.log('Failed to track download:', trackError);
      }
      
    } catch (error) {
      console.error('Download failed:', error);
      alert('Download failed. Please try again or contact support.');
    } finally {
      setLoading(false);
    }
  };

  const recommendedDownload = getRecommendedDownload();

  return (
    <div className="download-page">
      <div className="download-container">
        {onBack && (
          <div className="back-navigation">
            <button onClick={onBack} className="back-button">
              ← Back to Home
            </button>
          </div>
        )}
        <div className="download-hero">
          <h1>Download Time Tracker</h1>
          <p>
            Take your productivity to the next level with our desktop application.
            Track time, monitor activities, and boost your productivity across all your projects.
          </p>
        </div>

        {/* Recommended Download */}
        {recommendedDownload && (
          <div className="recommended-download">
            <h2>Recommended for your system</h2>
            <div className="download-card primary">
              <div className="download-info">
                <h3>{recommendedDownload.name}</h3>
                <div className="download-details">
                  <span className="size">{recommendedDownload.size}</span>
                  <span className="format">{recommendedDownload.format}</span>
                </div>
              </div>
              <button 
                className="download-btn primary"
                onClick={() => handleDownload(recommendedDownload.url, `time-tracker-${userPlatform}`)}
                disabled={loading}
              >
                {loading ? 'Downloading...' : 'Download Now'}
              </button>
            </div>
          </div>
        )}

        {/* All Downloads */}
        <div className="all-downloads">
          <h2>All Downloads</h2>
          
          {/* macOS Downloads */}
          <div className="platform-section">
            <h3>🍎 macOS</h3>
            <div className="download-options">
              <div className="download-card">
                <div className="download-info">
                  <h4>macOS (Apple Silicon)</h4>
                  <span className="compatibility">For M1, M2, M3 Macs</span>
                </div>
                <div className="download-actions">
                  <button 
                    className="download-btn"
                    onClick={() => handleDownload(downloadLinks.mac?.apple, 'time-tracker-macos-arm64.dmg')}
                  >
                    DMG
                  </button>
                  <button 
                    className="download-btn secondary"
                    onClick={() => handleDownload(downloadLinks.mac?.zip, 'time-tracker-macos-arm64.zip')}
                  >
                    ZIP
                  </button>
                </div>
              </div>
              
              <div className="download-card">
                <div className="download-info">
                  <h4>macOS (Intel)</h4>
                  <span className="compatibility">For Intel-based Macs</span>
                </div>
                <div className="download-actions">
                  <button 
                    className="download-btn"
                    onClick={() => handleDownload(downloadLinks.mac?.intel, 'time-tracker-macos-x64.dmg')}
                  >
                    DMG
                  </button>
                  <button 
                    className="download-btn secondary"
                    onClick={() => handleDownload(downloadLinks.mac?.zip, 'time-tracker-macos-x64.zip')}
                  >
                    ZIP
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Windows Downloads */}
          <div className="platform-section">
            <h3>🪟 Windows</h3>
            <div className="download-options">
              <div className="download-card">
                <div className="download-info">
                  <h4>Windows (64-bit)</h4>
                  <span className="compatibility">Recommended for most users</span>
                </div>
                <div className="download-actions">
                  <button 
                    className="download-btn"
                    onClick={() => handleDownload(downloadLinks.windows?.x64, 'time-tracker-windows-x64.exe')}
                  >
                    Installer
                  </button>
                  <button 
                    className="download-btn secondary"
                    onClick={() => handleDownload(downloadLinks.windows?.zip, 'time-tracker-windows-x64.zip')}
                  >
                    ZIP
                  </button>
                </div>
              </div>
              
              <div className="download-card">
                <div className="download-info">
                  <h4>Windows (32-bit)</h4>
                  <span className="compatibility">For older systems</span>
                </div>
                <div className="download-actions">
                  <button 
                    className="download-btn"
                    onClick={() => handleDownload(downloadLinks.windows?.x32, 'time-tracker-windows-x32.exe')}
                  >
                    Installer
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Linux Downloads */}
          <div className="platform-section">
            <h3>🐧 Linux</h3>
            <div className="download-options">
              <div className="download-card">
                <div className="download-info">
                  <h4>AppImage (Universal)</h4>
                  <span className="compatibility">Works on all distributions</span>
                </div>
                <div className="download-actions">
                  <button 
                    className="download-btn"
                    onClick={() => handleDownload(downloadLinks.linux?.appimage, 'time-tracker-linux.AppImage')}
                  >
                    AppImage
                  </button>
                </div>
              </div>
              
              <div className="download-card">
                <div className="download-info">
                  <h4>Debian/Ubuntu</h4>
                  <span className="compatibility">.deb package</span>
                </div>
                <div className="download-actions">
                  <button 
                    className="download-btn"
                    onClick={() => handleDownload(downloadLinks.linux?.deb, 'time-tracker-linux.deb')}
                  >
                    DEB
                  </button>
                </div>
              </div>
              
              <div className="download-card">
                <div className="download-info">
                  <h4>Red Hat/Fedora</h4>
                  <span className="compatibility">.rpm package</span>
                </div>
                <div className="download-actions">
                  <button 
                    className="download-btn"
                    onClick={() => handleDownload(downloadLinks.linux?.rpm, 'time-tracker-linux.rpm')}
                  >
                    RPM
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Requirements */}
        <div className="system-requirements">
          <h2>System Requirements</h2>
          <div className="requirements-grid">
            <div className="requirement-card">
              <h4>🍎 macOS</h4>
              <ul>
                <li>macOS 10.14 or later</li>
                <li>64-bit processor</li>
                <li>4 GB RAM minimum</li>
                <li>100 MB free disk space</li>
              </ul>
            </div>
            <div className="requirement-card">
              <h4>🪟 Windows</h4>
              <ul>
                <li>Windows 10 or later</li>
                <li>64-bit or 32-bit processor</li>
                <li>4 GB RAM minimum</li>
                <li>100 MB free disk space</li>
              </ul>
            </div>
            <div className="requirement-card">
              <h4>🐧 Linux</h4>
              <ul>
                <li>Ubuntu 18.04+ / Similar</li>
                <li>64-bit processor</li>
                <li>4 GB RAM minimum</li>
                <li>100 MB free disk space</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="features-section">
          <h2>What's Included</h2>
          <div className="features-grid">
            <div className="feature-item">
              <span className="feature-icon">⏱️</span>
              <h4>Time Tracking</h4>
              <p>Automatic and manual time tracking with project and task organization</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📸</span>
              <h4>Screenshot Monitoring</h4>
              <p>Optional screenshot capture to monitor productivity and activities</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📊</span>
              <h4>Analytics & Reports</h4>
              <p>Detailed insights into your time usage and productivity patterns</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔒</span>
              <h4>Secure & Private</h4>
              <p>Your data stays secure with local storage and encrypted communications</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DownloadPage;
