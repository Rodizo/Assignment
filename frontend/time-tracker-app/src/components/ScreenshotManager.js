import React, { useState, useEffect, useRef } from 'react';

const ScreenshotManager = ({ employee, token, apiBaseUrl }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [screenshotCount, setScreenshotCount] = useState(0);
  const [lastScreenshot, setLastScreenshot] = useState(null);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);

  // Screenshot interval (in milliseconds) - every 10 minutes
  const SCREENSHOT_INTERVAL = 10 * 60 * 1000;

  useEffect(() => {
    checkPermissions();
    return () => {
      stopMonitoring();
    };
  }, []);

  const checkPermissions = async () => {
    try {
      const { ipcRenderer } = window.require('electron');
      const permission = await ipcRenderer.invoke('check-screen-permissions');
      setHasPermission(permission);
    } catch (error) {
      console.error('Error checking permissions:', error);
      setError('Failed to check screen recording permissions');
    }
  };

  const requestPermissions = async () => {
    try {
      const { ipcRenderer } = window.require('electron');
      const granted = await ipcRenderer.invoke('request-screen-permissions');
      setHasPermission(granted);
      
      if (!granted) {
        setError('Screen recording permission was denied. Please enable it in System Preferences > Security & Privacy > Privacy > Screen Recording');
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      setError('Failed to request screen recording permissions');
    }
  };

  const takeScreenshot = async () => {
    try {
      const { ipcRenderer } = window.require('electron');
      const result = await ipcRenderer.invoke('take-screenshot');
      
      if (result.success) {
        // Get system info
        const systemInfo = await ipcRenderer.invoke('get-system-info');
        
        // Prepare screenshot data
        const screenshotData = {
          type: 'screenshot',
          timestamp: result.timestamp,
          employeeId: employee.id,
          user: systemInfo?.user || employee.name,
          computer: systemInfo?.hostname || 'Unknown',
          hwid: systemInfo?.hwid || 'unknown',
          os: systemInfo?.platform || 'darwin',
          osVersion: systemInfo?.osVersion || 'unknown',
          name: employee.name,
          active: true,
          link: `data:image/png;base64,${result.data}` // Store base64 image
        };

        // Send to backend
        const response = await fetch(`${apiBaseUrl}/analytics/screenshot`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(screenshotData)
        });

        if (response.ok) {
          setScreenshotCount(prev => prev + 1);
          setLastScreenshot(new Date().toLocaleTimeString());
          setError('');
        } else {
          throw new Error('Failed to save screenshot');
        }
      } else {
        throw new Error(result.error || 'Failed to capture screenshot');
      }
    } catch (error) {
      console.error('Error taking screenshot:', error);
      setError(`Screenshot failed: ${error.message}`);
    }
  };

  const startMonitoring = () => {
    if (!hasPermission) {
      setError('Screen recording permission required');
      return;
    }

    setIsMonitoring(true);
    setError('');
    
    // Take initial screenshot
    takeScreenshot();
    
    // Set up recurring screenshots
    intervalRef.current = setInterval(takeScreenshot, SCREENSHOT_INTERVAL);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  return (
    <div className="screenshot-status">
      {!hasPermission ? (
        <div>
          <div className="permission-warning">
            Screen recording permission is required for screenshot monitoring.
          </div>
          <button onClick={requestPermissions} className="permission-button">
            Request Permission
          </button>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: '20px' }}>
            <strong>Screenshot Monitoring:</strong> {isMonitoring ? 'Active' : 'Inactive'}
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            Screenshots taken: {screenshotCount}
          </div>
          
          {lastScreenshot && (
            <div style={{ marginBottom: '15px' }}>
              Last screenshot: {lastScreenshot}
            </div>
          )}
          
          <div style={{ marginBottom: '15px', fontSize: '0.9rem', opacity: 0.8 }}>
            Screenshots are taken every 10 minutes while monitoring is active.
          </div>
          
          {!isMonitoring ? (
            <button onClick={startMonitoring} className="permission-button">
              Start Monitoring
            </button>
          ) : (
            <button onClick={stopMonitoring} className="permission-button" style={{ background: '#ff3b30' }}>
              Stop Monitoring
            </button>
          )}
        </div>
      )}
      
      {error && (
        <div className="permission-warning" style={{ marginTop: '15px' }}>
          {error}
        </div>
      )}
    </div>
  );
};

export default ScreenshotManager;
