import React, { useState, useEffect, useRef } from 'react';

const ScreenshotMonitor = ({ 
  isRunning, 
  selectedProject, 
  selectedTask, 
  employee, 
  token, 
  apiBaseUrl,
  intervalMinutes = 2 // Take screenshot every 2 minutes by default
}) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [lastScreenshot, setLastScreenshot] = useState(null);
  const [screenshotCount, setScreenshotCount] = useState(0);
  const intervalRef = useRef(null);

  // Check screen recording permissions on component mount
  useEffect(() => {
    checkScreenPermissions();
  }, []);

  // Start/stop screenshot monitoring based on timer state
  useEffect(() => {
    if (isRunning && hasPermission && selectedProject && selectedTask) {
      startScreenshotMonitoring();
    } else {
      stopScreenshotMonitoring();
    }

    return () => stopScreenshotMonitoring();
  }, [isRunning, hasPermission, selectedProject, selectedTask, intervalMinutes]);

  const checkScreenPermissions = async () => {
    try {
      if (window.require) {
        const { ipcRenderer } = window.require('electron');
        const permission = await ipcRenderer.invoke('check-screen-permissions');
        setHasPermission(permission);
      } else {
        // Web environment - no screen capture available
        setHasPermission(false);
      }
      setPermissionChecked(true);
    } catch (error) {
      console.error('Error checking screen permissions:', error);
      setHasPermission(false);
      setPermissionChecked(true);
    }
  };

  const requestScreenPermissions = async () => {
    try {
      if (window.require) {
        const { ipcRenderer } = window.require('electron');
        const permission = await ipcRenderer.invoke('request-screen-permissions');
        setHasPermission(permission);
        
        if (permission) {
          console.log('Screen recording permission granted');
        } else {
          console.log('Screen recording permission denied or not available');
          // Show detailed instructions
          const instructions = `To enable screenshot monitoring, please follow these steps:

1. Open System Preferences (or System Settings on macOS Ventura+)
2. Go to Security & Privacy → Privacy → Screen Recording
   (or Privacy & Security → Screen & System Audio Recording)
3. Click the lock icon and enter your password
4. Look for "Electron" or "Time Tracker" in the list
5. Check the box next to it to enable
6. Restart this app

If the app doesn't appear in the list, try:
- Clicking this "Request Permission" button again
- Manually adding the app using the "+" button`;
          
          alert(instructions);
        }
      } else {
        alert('Screenshot monitoring is only available in the desktop app');
      }
    } catch (error) {
      console.error('Error requesting screen permissions:', error);
      alert('Failed to request screen recording permissions. Please check System Preferences manually.');
    }
  };

  const takeScreenshot = async () => {
    try {
      if (!window.require) {
        console.log('Screenshot not available in web environment');
        return;
      }

      const { ipcRenderer } = window.require('electron');
      const result = await ipcRenderer.invoke('take-screenshot');
      
      if (result.success) {
        console.log('Screenshot taken successfully');
        setLastScreenshot(new Date());
        setScreenshotCount(prev => prev + 1);
        
        // Send screenshot to backend
        await saveScreenshot(result.data, result.timestamp);
      } else {
        console.error('Failed to take screenshot:', result.error);
        if (!result.hasPermission) {
          setHasPermission(false);
        }
      }
    } catch (error) {
      console.error('Error taking screenshot:', error);
    }
  };

  const saveScreenshot = async (base64Data, timestamp) => {
    try {
      const screenshotData = {
        type: 'screenshot',
        timestamp: timestamp,
        timezoneOffset: new Date().getTimezoneOffset(),
        app: 'Time Tracker',
        title: `Screenshot - ${new Date(timestamp).toLocaleString()}`,
        projectId: selectedProject,
        taskId: selectedTask,
        user: employee.name,
        computer: 'Desktop App',
        active: true,
        link: `data:image/png;base64,${base64Data}`
      };

      const response = await fetch(`${apiBaseUrl}/analytics/screenshot`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(screenshotData)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Screenshot saved to backend:', result.id);
      } else {
        const error = await response.json();
        console.error('Failed to save screenshot:', error);
      }
    } catch (error) {
      console.error('Error saving screenshot:', error);
    }
  };

  const startScreenshotMonitoring = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    console.log(`Starting screenshot monitoring (every ${intervalMinutes} minutes)`);
    
    // Take initial screenshot after 30 seconds
    setTimeout(takeScreenshot, 30000);
    
    // Set up interval for subsequent screenshots
    intervalRef.current = setInterval(() => {
      takeScreenshot();
    }, intervalMinutes * 60 * 1000); // Convert minutes to milliseconds
  };

  const stopScreenshotMonitoring = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      console.log('Screenshot monitoring stopped');
    }
  };

  const formatLastScreenshot = () => {
    if (!lastScreenshot) return 'Never';
    return lastScreenshot.toLocaleTimeString();
  };

  if (!permissionChecked) {
    return (
      <div className="screenshot-monitor">
        <div className="screenshot-status">
          <div className="status-indicator checking">
            <div className="indicator-dot"></div>
            <span>Checking permissions...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screenshot-monitor">
      <div className="screenshot-header">
        <h3>Screenshot Monitoring</h3>
      </div>
      
      <div className="screenshot-status">
        {!hasPermission ? (
          <div className="permission-required">
            <div className="status-indicator warning">
              <div className="indicator-dot"></div>
              <span>Screen recording permission is required for screenshot monitoring.</span>
            </div>
            <button 
              onClick={requestScreenPermissions}
              className="permission-button"
            >
              Request Permission
            </button>
          </div>
        ) : (
          <div className="permission-granted">
            <div className="status-indicator success">
              <div className="indicator-dot"></div>
              <span>
                {isRunning && selectedProject && selectedTask 
                  ? `Monitoring active (every ${intervalMinutes} min)` 
                  : 'Ready to monitor'
                }
              </span>
            </div>
            
            <div className="screenshot-stats">
              <div className="stat">
                <span className="label">Screenshots taken:</span>
                <span className="value">{screenshotCount}</span>
              </div>
              <div className="stat">
                <span className="label">Last screenshot:</span>
                <span className="value">{formatLastScreenshot()}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .screenshot-monitor {
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          padding: 16px;
          margin: 16px 0;
        }

        .screenshot-header h3 {
          margin: 0 0 12px 0;
          color: #333;
          font-size: 16px;
          font-weight: 600;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .indicator-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .status-indicator.checking .indicator-dot {
          background: #ffc107;
          animation: pulse 2s infinite;
        }

        .status-indicator.warning .indicator-dot {
          background: #dc3545;
        }

        .status-indicator.success .indicator-dot {
          background: #28a745;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }

        .permission-button {
          background: #007bff;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          transition: background-color 0.2s;
        }

        .permission-button:hover {
          background: #0056b3;
        }

        .screenshot-stats {
          display: flex;
          gap: 24px;
          margin-top: 8px;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .stat .label {
          font-size: 12px;
          color: #666;
          font-weight: 500;
        }

        .stat .value {
          font-size: 14px;
          color: #333;
          font-weight: 600;
        }

        .permission-required {
          text-align: center;
        }

        .permission-granted {
          /* Add any specific styles for granted state */
        }
      `}</style>
    </div>
  );
};

export default ScreenshotMonitor;
