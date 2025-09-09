import React, { useState, useEffect } from 'react';
import Timer from './Timer';
import ProjectsList from './ProjectsList';
import ScreenshotManager from './ScreenshotManager';
import ActivityHistory from './ActivityHistory';

const Dashboard = ({ employee, token, onLogout, apiBaseUrl }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('timer'); // 'timer', 'projects', 'history'
  const [refreshHistory, setRefreshHistory] = useState(0);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/employee/${employee.id}/projects`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      } else {
        setError('Failed to fetch projects');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    if (tabName === 'history') {
      // Trigger refresh of activity history
      setRefreshHistory(prev => prev + 1);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1 className="dashboard-title">Time Tracker</h1>
        <div className="employee-info">
          <span>Welcome, {employee.name}</span>
          <button onClick={onLogout} className="logout-button">
            Logout
          </button>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button 
          className={`tab-button ${activeTab === 'timer' ? 'active' : ''}`}
          onClick={() => handleTabChange('timer')}
        >
          📊 Timer
        </button>
        <button 
          className={`tab-button ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => handleTabChange('projects')}
        >
          📁 Projects
        </button>
        <button 
          className={`tab-button ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => handleTabChange('history')}
        >
          📈 Activity History
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'timer' && (
          <div className="card">
            <h2 className="card-title">Time Tracking</h2>
            <Timer 
              projects={projects}
              employee={employee}
              token={token}
              apiBaseUrl={apiBaseUrl}
            />
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="card">
            <h2 className="card-title">Your Projects</h2>
            <ProjectsList projects={projects} loading={loading} />
          </div>
        )}

        {activeTab === 'history' && (
          <ActivityHistory 
            employee={employee}
            token={token}
            apiBaseUrl={apiBaseUrl}
            refreshTrigger={refreshHistory}
          />
        )}
      </div>

      <style jsx>{`
        .tab-navigation {
          display: flex;
          border-bottom: 2px solid #eee;
          margin-bottom: 20px;
          background: white;
          border-radius: 8px 8px 0 0;
          overflow: hidden;
        }

        .tab-button {
          flex: 1;
          padding: 15px 20px;
          border: none;
          background: #f8f9fa;
          cursor: pointer;
          font-size: 16px;
          font-weight: 500;
          transition: all 0.3s ease;
          border-bottom: 3px solid transparent;
        }

        .tab-button:hover {
          background: #e9ecef;
        }

        .tab-button.active {
          background: white;
          border-bottom-color: #007bff;
          color: #007bff;
        }

        .tab-content {
          min-height: 500px;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
