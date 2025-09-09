import React, { useState, useEffect, useRef } from 'react';
import ScreenshotMonitor from './ScreenshotMonitor';

const Timer = ({ projects, employee, token, apiBaseUrl }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [time, setTime] = useState(0);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedTask, setSelectedTask] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [pausedTime, setPausedTime] = useState(0);
  const intervalRef = useRef(null);

  // Format time display
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get current system info
  const getSystemInfo = async () => {
    try {
      // Check if we're in Electron environment
      if (window.require) {
        const { ipcRenderer } = window.require('electron');
        return await ipcRenderer.invoke('get-system-info');
      } else {
        // Fallback for web browser
        return {
          platform: 'web',
          hostname: 'unknown',
          user: 'web-user',
          osVersion: 'unknown',
          hwid: 'web-hwid-' + Math.random().toString(36).substr(2, 9)
        };
      }
    } catch (error) {
      console.error('Error getting system info:', error);
      return {
        platform: 'unknown',
        hostname: 'unknown',
        user: 'unknown',
        osVersion: 'unknown',
        hwid: 'unknown'
      };
    }
  };

  // Start timer
  const handleStart = async () => {
    if (!selectedProject || !selectedTask) {
      alert('Please select a project and task before starting the timer.');
      return;
    }

    const currentTime = Date.now();
    setStartTime(currentTime);
    setIsRunning(true);
    setIsPaused(false);
    
    intervalRef.current = setInterval(() => {
      setTime(prevTime => prevTime + 1);
    }, 1000);
  };

  // Pause timer
  const handlePause = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPaused(true);
    setIsRunning(false);
    setPausedTime(time);
  };

  // Resume timer
  const handleResume = () => {
    setIsRunning(true);
    setIsPaused(false);
    
    intervalRef.current = setInterval(() => {
      setTime(prevTime => prevTime + 1);
    }, 1000);
  };

  // Stop timer and save time entry
  const handleStop = async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (startTime && time > 0) {
      try {
        const endTime = Date.now();
        const systemInfo = await getSystemInfo();
        
        console.log('Stopping timer with:', {
          startTime,
          endTime,
          duration: time,
          projectId: selectedProject,
          taskId: selectedTask,
          systemInfo
        });
        
        const timeEntryData = {
          type: 'manual',
          start: startTime,
          end: endTime,
          projectId: selectedProject,
          taskId: selectedTask,
          billable: true,
          user: systemInfo?.user || employee.name,
          computer: systemInfo?.hostname || 'Unknown',
          hwid: systemInfo?.hwid || 'unknown',
          os: systemInfo?.platform || 'darwin',
          osVersion: systemInfo?.osVersion || 'unknown',
          name: employee.name
        };

        console.log('Sending time entry data:', timeEntryData);

        const response = await fetch(`${apiBaseUrl}/analytics/window`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(timeEntryData)
        });

        console.log('Response status:', response.status);
        const responseData = await response.json();
        console.log('Response data:', responseData);

        if (response.ok) {
          alert(`Time entry saved: ${formatTime(time)}`);
        } else {
          console.error('Failed to save time entry:', responseData);
          alert(`Failed to save time entry: ${responseData.message || 'Unknown error'}`);
        }
      } catch (error) {
        console.error('Error saving time entry:', error);
        alert(`Failed to save time entry: ${error.message}`);
      }
    }

    // Reset timer
    setIsRunning(false);
    setIsPaused(false);
    setTime(0);
    setStartTime(null);
    setPausedTime(0);
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Get tasks for selected project
  const getTasksForProject = () => {
    const project = projects.find(p => p.id === selectedProject);
    return project?.tasks || [];
  };

  const getTimerStatus = () => {
    if (isRunning) return 'Running';
    if (isPaused) return 'Paused';
    return 'Stopped';
  };

  return (
    <div className="timer-container">
      <div className="timer-display">
        {formatTime(time)}
      </div>
      
      <div className="timer-status">
        Status: {getTimerStatus()}
      </div>

      <div className="project-selector">
        <select
          value={selectedProject}
          onChange={(e) => {
            setSelectedProject(e.target.value);
            setSelectedTask(''); // Reset task when project changes
          }}
          className="project-select"
          disabled={isRunning}
        >
          <option value="">Select a project...</option>
          {projects.map(project => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {selectedProject && (
        <div className="project-selector">
          <select
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            className="project-select"
            disabled={isRunning}
          >
            <option value="">Select a task...</option>
            {getTasksForProject().map(task => (
              <option key={task.id} value={task.id}>
                {task.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="timer-controls">
        {!isRunning && !isPaused && (
          <button 
            onClick={handleStart} 
            className="timer-button start-button"
            disabled={!selectedProject || !selectedTask}
          >
            Start
          </button>
        )}
        
        {isRunning && (
          <button 
            onClick={handlePause} 
            className="timer-button pause-button"
          >
            Pause
          </button>
        )}
        
        {isPaused && (
          <button 
            onClick={handleResume} 
            className="timer-button start-button"
          >
            Resume
          </button>
        )}
        
        {(isRunning || isPaused) && (
          <button 
            onClick={handleStop} 
            className="timer-button stop-button"
          >
            Stop
          </button>
        )}
      </div>

      <ScreenshotMonitor
        isRunning={isRunning}
        selectedProject={selectedProject}
        selectedTask={selectedTask}
        employee={employee}
        token={token}
        apiBaseUrl={apiBaseUrl}
        intervalMinutes={2}
      />
    </div>
  );
};

export default Timer;
