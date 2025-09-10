import React, { useState } from 'react';

const LoginPage = ({ onLogin, loading, error, employee, setError }) => {
  const [email, setEmail] = useState(employee?.email || '');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    await onLogin(email, password);
  };

  return (
    <div className="login-page">
      <div className="card">
        <h2>Welcome to Time Tracker</h2>
        <p>Please log in with your credentials to continue the onboarding process.</p>
        
        {employee && (
          <div className="employee-info">
            <p><strong>Welcome, {employee.name}!</strong></p>
            <p>Please enter your password to continue.</p>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              autoFocus={!employee?.email} // Focus on email if not pre-filled
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoFocus={employee?.email} // Focus on password if email is pre-filled
            />
            <small className="form-hint">
              Use the temporary password provided in your welcome email
            </small>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="help-section">
          <h3>Need Help?</h3>
          <ul>
            <li>Check your email for the welcome message with your temporary password</li>
            <li>Make sure you're using the correct email address</li>
            <li>Contact your administrator if you continue to have issues</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
