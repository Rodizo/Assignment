import React, { useState, useEffect } from 'react';

const ActivityHistory = ({ employee, token, apiBaseUrl, refreshTrigger }) => {
  const [timeEntries, setTimeEntries] = useState([]);
  const [screenshots, setScreenshots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('00:00');
  const [endTime, setEndTime] = useState('23:59');
  const [useCustomRange, setUseCustomRange] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [viewMode, setViewMode] = useState('timeline'); // 'timeline' or 'detailed'

  useEffect(() => {
    fetchActivityData();
  }, [selectedDate, startDate, endDate, startTime, endTime, useCustomRange]);

  // Refetch data when component becomes active
  useEffect(() => {
    fetchActivityData();
  }, []);

  // Refetch data when refresh is triggered
  useEffect(() => {
    if (refreshTrigger > 0) {
      fetchActivityData();
    }
  }, [refreshTrigger]);

  const fetchActivityData = async () => {
    setLoading(true);
    setError('');
    
    try {
      let startTimestamp, endTimestamp;
      
      if (useCustomRange) {
        // Parse custom start date/time
        const startDateTime = new Date(`${startDate}T${startTime}:00`);
        const endDateTime = new Date(`${endDate}T${endTime}:00`);
        startTimestamp = startDateTime.getTime();
        endTimestamp = endDateTime.getTime();
      } else {
        // Use single date selection (full day)
        const startOfDay = new Date(selectedDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(selectedDate);
        endOfDay.setHours(23, 59, 59, 999);
        startTimestamp = startOfDay.getTime();
        endTimestamp = endOfDay.getTime();
      }

      console.log(`Fetching data from ${new Date(startTimestamp)} to ${new Date(endTimestamp)}`);

      const timeEntriesResponse = await fetch(
        `${apiBaseUrl}/analytics/window?start=${startTimestamp}&end=${endTimestamp}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const screenshotsResponse = await fetch(
        `${apiBaseUrl}/analytics/screenshot?start=${startTimestamp}&end=${endTimestamp}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (timeEntriesResponse.ok && screenshotsResponse.ok) {
        const timeEntriesData = await timeEntriesResponse.json();
        const screenshotsData = await screenshotsResponse.json();
        
        // Data is already filtered by employee on the backend
        setTimeEntries(timeEntriesData);
        setScreenshots(screenshotsData);
        
        const dateRange = useCustomRange 
          ? `${startDate} ${startTime} to ${endDate} ${endTime}`
          : selectedDate;
        console.log(`Loaded ${timeEntriesData.length} time entries and ${screenshotsData.length} screenshots for ${dateRange}`);
      } else {
        setError('Failed to fetch activity data');
      }
    } catch (err) {
      setError('Failed to connect to server');
      console.error('Error fetching activity data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatDuration = (start, end) => {
    const duration = Math.floor((end - start) / 1000);
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const getScreenshotsForEntry = (entry) => {
    return screenshots.filter(screenshot => 
      screenshot.timestamp >= entry.start && 
      screenshot.timestamp <= entry.end &&
      screenshot.projectId === entry.projectId
    );
  };

  const getTotalWorkTime = () => {
    return timeEntries.reduce((total, entry) => {
      return total + (entry.end - entry.start);
    }, 0);
  };

  const getProjectBreakdown = () => {
    const breakdown = {};
    timeEntries.forEach(entry => {
      if (!breakdown[entry.projectId]) {
        breakdown[entry.projectId] = {
          projectId: entry.projectId,
          duration: 0,
          entries: 0
        };
      }
      breakdown[entry.projectId].duration += (entry.end - entry.start);
      breakdown[entry.projectId].entries += 1;
    });
    return Object.values(breakdown);
  };

  if (loading) {
    return (
      <div className="activity-loading">
        <div className="loading-spinner"></div>
        <p>Loading activity history...</p>
      </div>
    );
  }

  return (
    <div className="activity-history">
      <div className="activity-header">
        <h3>Activity History</h3>
        <div className="activity-controls">
          <div className="date-range-toggle">
            <label className="range-toggle-label">
              <input
                type="checkbox"
                checked={useCustomRange}
                onChange={(e) => setUseCustomRange(e.target.checked)}
              />
              Custom Range
            </label>
          </div>
          
          {useCustomRange ? (
            <div className="custom-range-controls">
              <div className="range-input-group">
                <label>From:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="date-picker"
                />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="time-picker"
                />
              </div>
              <div className="range-input-group">
                <label>To:</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="date-picker"
                />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="time-picker"
                />
              </div>
            </div>
          ) : (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="date-picker"
            />
          )}
          
          <button 
            onClick={() => fetchActivityData()} 
            className="refresh-button"
            disabled={loading}
          >
            🔄 Refresh
          </button>
          <div className="view-toggle">
            <button
              className={`toggle-btn ${viewMode === 'timeline' ? 'active' : ''}`}
              onClick={() => setViewMode('timeline')}
            >
              Timeline
            </button>
            <button
              className={`toggle-btn ${viewMode === 'detailed' ? 'active' : ''}`}
              onClick={() => setViewMode('detailed')}
            >
              Detailed
            </button>
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {timeEntries.length === 0 ? (
        <div className="no-activity">
          <p>No activity found for {useCustomRange 
            ? `${startDate} ${startTime} to ${endDate} ${endTime}`
            : selectedDate}
          </p>
        </div>
      ) : (
        <>
          {/* Summary Section */}
          <div className="activity-summary">
            <div className="summary-card">
              <h4>Total Work Time</h4>
              <span className="summary-value">{formatDuration(0, getTotalWorkTime())}</span>
            </div>
            <div className="summary-card">
              <h4>Time Entries</h4>
              <span className="summary-value">{timeEntries.length}</span>
            </div>
            <div className="summary-card">
              <h4>Screenshots</h4>
              <span className="summary-value">{screenshots.length}</span>
            </div>
          </div>

          {/* Project Breakdown */}
          <div className="project-breakdown">
            <h4>Project Breakdown</h4>
            <div className="breakdown-list">
              {getProjectBreakdown().map(project => (
                <div key={project.projectId} className="breakdown-item">
                  <span className="project-name">Project: {project.projectId}</span>
                  <span className="project-time">{formatDuration(0, project.duration)}</span>
                  <span className="project-entries">{project.entries} sessions</span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Timeline/Detailed View */}
          {viewMode === 'timeline' ? (
            <div className="activity-timeline">
              <h4>Timeline View</h4>
              {timeEntries.map(entry => {
                const entryScreenshots = getScreenshotsForEntry(entry);
                return (
                  <div 
                    key={entry.id} 
                    className="timeline-entry"
                    onClick={() => setSelectedEntry(selectedEntry === entry.id ? null : entry.id)}
                  >
                    <div className="timeline-header">
                      <div className="entry-time">
                        <strong>{formatTime(entry.start)} - {formatTime(entry.end)}</strong>
                        <span className="duration">({formatDuration(entry.start, entry.end)})</span>
                      </div>
                      <div className="entry-project">
                        <span className="project-tag">Project: {entry.projectId}</span>
                        <span className="task-tag">Task: {entry.taskId}</span>
                      </div>
                    </div>
                    
                    {selectedEntry === entry.id && (
                      <div className="timeline-details">
                        <div className="entry-info">
                          <div className="info-item">
                            <label>Type:</label>
                            <span>{entry.type}</span>
                          </div>
                          <div className="info-item">
                            <label>Computer:</label>
                            <span>{entry.computer}</span>
                          </div>
                          <div className="info-item">
                            <label>OS:</label>
                            <span>{entry.os}</span>
                          </div>
                          <div className="info-item">
                            <label>Billable:</label>
                            <span>{entry.billable ? 'Yes' : 'No'}</span>
                          </div>
                        </div>
                        
                        {entryScreenshots.length > 0 && (
                          <div className="entry-screenshots">
                            <h5>Screenshots ({entryScreenshots.length})</h5>
                            <div className="screenshots-grid">
                              {entryScreenshots.map(screenshot => (
                                <div key={screenshot.id} className="screenshot-item">
                                  <img
                                    src={screenshot.link}
                                    alt={`Screenshot at ${formatTime(screenshot.timestamp)}`}
                                    className="screenshot-thumbnail"
                                    onClick={() => window.open(screenshot.link, '_blank')}
                                  />
                                  <div className="screenshot-info">
                                    <span className="screenshot-time">{formatTime(screenshot.timestamp)}</span>
                                    <span className="screenshot-app">{screenshot.app || 'Unknown App'}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="activity-detailed">
              <h4>Detailed View</h4>
              <div className="detailed-table">
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Duration</th>
                      <th>Project</th>
                      <th>Task</th>
                      <th>Type</th>
                      <th>Screenshots</th>
                      <th>Billable</th>
                    </tr>
                  </thead>
                  <tbody>
                    {timeEntries.map(entry => (
                      <tr key={entry.id}>
                        <td>{formatTime(entry.start)} - {formatTime(entry.end)}</td>
                        <td>{formatDuration(entry.start, entry.end)}</td>
                        <td>{entry.projectId}</td>
                        <td>{entry.taskId}</td>
                        <td>{entry.type}</td>
                        <td>{getScreenshotsForEntry(entry).length}</td>
                        <td>{entry.billable ? '✓' : '✗'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <style jsx>{`
        .activity-history {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .activity-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.3);
          padding-bottom: 15px;
        }

        .activity-header h3 {
          color: white;
          margin: 0;
          font-size: 1.5rem;
        }

        .activity-controls {
          display: flex;
          gap: 15px;
          align-items: center;
        }

        .date-picker {
          padding: 8px 12px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 4px;
          font-size: 14px;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          backdrop-filter: blur(5px);
        }

        .date-picker::-webkit-calendar-picker-indicator {
          filter: invert(1);
        }

        .refresh-button {
          padding: 8px 12px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 14px;
        }

        .refresh-button:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.2);
        }

        .refresh-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .view-toggle {
          display: flex;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 4px;
          overflow: hidden;
        }

        .toggle-btn {
          padding: 8px 16px;
          border: none;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          cursor: pointer;
          transition: all 0.2s;
        }

        .toggle-btn.active {
          background: rgba(0, 123, 255, 0.8);
          color: white;
        }

        .toggle-btn:hover:not(.active) {
          background: rgba(255, 255, 255, 0.2);
        }

        .activity-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 25px;
        }

        .summary-card {
          background: rgba(255, 255, 255, 0.15);
          padding: 15px;
          border-radius: 6px;
          text-align: center;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .summary-card h4 {
          margin: 0 0 10px 0;
          color: rgba(255, 255, 255, 0.9);
          font-size: 14px;
        }

        .summary-value {
          font-size: 24px;
          font-weight: bold;
          color: white;
        }

        .project-breakdown {
          margin-bottom: 25px;
        }

        .project-breakdown h4 {
          color: white;
          margin-bottom: 15px;
        }

        .breakdown-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .breakdown-item {
          display: grid;
          grid-template-columns: 1fr auto auto;
          gap: 15px;
          padding: 10px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          align-items: center;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .project-name {
          font-weight: 500;
          color: white;
        }

        .project-time {
          color: #4fc3f7;
          font-weight: bold;
        }

        .project-entries {
          color: rgba(255, 255, 255, 0.8);
          font-size: 14px;
        }

        .timeline-entry {
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 6px;
          margin-bottom: 10px;
          cursor: pointer;
          transition: all 0.2s;
          background: rgba(255, 255, 255, 0.1);
        }

        .timeline-entry:hover {
          border-color: #4fc3f7;
          box-shadow: 0 2px 8px rgba(79, 195, 247, 0.3);
        }

        .timeline-header {
          padding: 15px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .entry-time {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .entry-time strong {
          color: white;
        }

        .duration {
          color: rgba(255, 255, 255, 0.8);
          font-size: 14px;
        }

        .entry-project {
          display: flex;
          gap: 10px;
        }

        .project-tag, .task-tag {
          background: rgba(255, 255, 255, 0.2);
          padding: 4px 8px;
          border-radius: 3px;
          font-size: 12px;
          color: white;
        }

        .project-tag {
          background: rgba(79, 195, 247, 0.3);
          border: 1px solid rgba(79, 195, 247, 0.5);
        }

        .task-tag {
          background: rgba(156, 39, 176, 0.3);
          border: 1px solid rgba(156, 39, 176, 0.5);
        }

        .timeline-details {
          border-top: 1px solid rgba(255, 255, 255, 0.3);
          padding: 15px;
          background: rgba(255, 255, 255, 0.05);
        }

        .entry-info {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 10px;
          margin-bottom: 15px;
        }

        .info-item {
          display: flex;
          gap: 10px;
        }

        .info-item label {
          font-weight: 500;
          color: rgba(255, 255, 255, 0.9);
          min-width: 80px;
        }

        .info-item span {
          color: white;
        }

        .entry-screenshots h5 {
          color: white;
          margin-bottom: 10px;
        }

        .screenshots-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 15px;
          margin-top: 10px;
        }

        .screenshot-item {
          text-align: center;
        }

        .screenshot-thumbnail {
          width: 100%;
          height: 100px;
          object-fit: cover;
          border-radius: 4px;
          cursor: pointer;
          border: 1px solid rgba(255, 255, 255, 0.3);
          transition: transform 0.2s;
        }

        .screenshot-thumbnail:hover {
          transform: scale(1.05);
          border-color: #4fc3f7;
        }

        .screenshot-info {
          margin-top: 5px;
          font-size: 12px;
        }

        .screenshot-time {
          display: block;
          font-weight: 500;
          color: white;
        }

        .screenshot-app {
          color: rgba(255, 255, 255, 0.8);
        }

        .detailed-table {
          overflow-x: auto;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.3);
        }

        .detailed-table table {
          width: 100%;
          border-collapse: collapse;
          background: rgba(255, 255, 255, 0.1);
        }

        .detailed-table th,
        .detailed-table td {
          padding: 10px;
          text-align: left;
          border-bottom: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
        }

        .detailed-table th {
          background: rgba(255, 255, 255, 0.2);
          font-weight: 600;
          color: white;
        }

        .detailed-table tr:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .no-activity {
          text-align: center;
          padding: 40px;
          color: rgba(255, 255, 255, 0.8);
        }

        .activity-loading {
          text-align: center;
          padding: 40px;
        }

        .activity-loading p {
          color: white;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(255, 255, 255, 0.3);
          border-top: 4px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 15px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .error-message {
          background: rgba(255, 69, 58, 0.2);
          color: #ff6b6b;
          padding: 10px;
          border-radius: 4px;
          margin-bottom: 15px;
          border: 1px solid rgba(255, 69, 58, 0.3);
        }

        .date-range-toggle {
          display: flex;
          align-items: center;
        }

        .range-toggle-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: white;
          font-size: 14px;
          cursor: pointer;
        }

        .range-toggle-label input[type="checkbox"] {
          accent-color: #4fc3f7;
        }

        .custom-range-controls {
          display: flex;
          gap: 15px;
          align-items: center;
        }

        .range-input-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .range-input-group label {
          color: white;
          font-size: 14px;
          font-weight: 500;
          min-width: 35px;
        }

        .time-picker {
          padding: 8px 12px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 4px;
          font-size: 14px;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          backdrop-filter: blur(5px);
          width: 120px;
        }

        .time-picker::-webkit-calendar-picker-indicator {
          filter: invert(1);
        }

        @media (max-width: 768px) {
          .activity-controls {
            flex-direction: column;
            gap: 10px;
            align-items: stretch;
          }

          .custom-range-controls {
            flex-direction: column;
            gap: 10px;
          }

          .range-input-group {
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

export default ActivityHistory;
