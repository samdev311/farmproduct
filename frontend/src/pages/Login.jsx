import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ShieldCheck, Truck, Sprout, Loader, User } from 'lucide-react';
import { api } from '../services/api';

const Login = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [signupRole, setSignupRole] = useState('Staff');
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login, error, setError } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (isSignup) {
      if (!username || !email || !password || !confirmPassword) {
        setError('Please fill in all fields');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await api.signup({ username, email, password, role: signupRole });
        if (res.success) {
          // Automatically log them in after successful signup
          const loginRes = await login(email, password);
          if (!loginRes.success) {
            setError(loginRes.message || 'Signup successful, but login failed. Please try logging in manually.');
            setIsSignup(false);
          }
        } else {
          setError(res.message || 'Registration failed');
        }
      } catch (err) {
        console.error('Signup error:', err);
        setError('Connection failed. Please ensure backend is running.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }
      setIsSubmitting(true);
      const result = await login(email, password);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card-container">
        <form onSubmit={handleSubmit} className="login-card">
          {/* Cooperative Logo SVG */}
          <div className="login-logo-container">
            <div className="coop-logo-circle">
              <Sprout size={36} className="coop-logo-icon" />
            </div>
            <h1 className="coop-name-primary">TWIHAZE MU BIRIBWA</h1>
            <h2 className="coop-name-secondary">COOPERATIVE</h2>
            <div className="divider-line"></div>
            <p className="system-subtitle">FARM PRODUCTS MANAGEMENT SYSTEM</p>
          </div>

          <div className="welcome-text-container">
            <h3 className="welcome-title">{isSignup ? 'Create Account' : 'Welcome Back!'}</h3>
            <p className="welcome-subtitle">
              {isSignup ? 'Register a new cooperative member' : 'Please login to your account'}
            </p>
          </div>

          {error && <div className="login-error-alert">{error}</div>}

          {/* Full Name / Username field for signup */}
          {isSignup && (
            <div className="login-input-group">
              <label className="login-input-label">Full Name / Username</label>
              <div className="login-input-wrapper">
                <User size={18} className="login-input-icon" />
                <input
                  type="text"
                  className="login-field"
                  placeholder="Enter your name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {/* Email input */}
          <div className="login-input-group">
            <label className="login-input-label">Email address</label>
            <div className="login-input-wrapper">
              <Mail size={18} className="login-input-icon" />
              <input
                type="email"
                className="login-field"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password input */}
          <div className="login-input-group">
            <label className="login-input-label">Password</label>
            <div className="login-input-wrapper">
              <Lock size={18} className="login-input-icon" />
              <input
                type="password"
                className="login-field"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Confirm Password field for signup */}
          {isSignup && (
            <div className="login-input-group">
              <label className="login-input-label">Confirm Password</label>
              <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input
                  type="password"
                  className="login-field"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {/* Role selection field for signup */}
          {isSignup && (
            <div className="login-input-group">
              <label className="login-input-label">System Role</label>
              <div className="login-input-wrapper">
                <ShieldCheck size={18} className="login-input-icon" />
                <select
                  className="login-field select-field"
                  value={signupRole}
                  onChange={(e) => setSignupRole(e.target.value)}
                  required
                >
                  <option value="Staff">Staff</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
          )}

          {/* Remember me and Forgot password */}
          {!isSignup && (
            <div className="login-actions-row">
              <label className="remember-me-checkbox">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <a href="#forgot" className="forgot-password-link" onClick={() => alert('Please contact the System Administrator to reset your password.')}>
                Forgot password?
              </a>
            </div>
          )}

          {/* Submit Button */}
          <button type="submit" className="login-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader size={18} className="animate-spin-icon" />
                <span>{isSignup ? 'Registering...' : 'Logging in...'}</span>
              </>
            ) : (
              <span>{isSignup ? 'Register' : 'Login'}</span>
            )}
          </button>

          {!isSignup ? (
            <p className="signup-footer-text">
              Don't have an account?{' '}
              <span className="signup-highlight" onClick={() => { setIsSignup(true); setError(null); }}>
                Sign up
              </span>
            </p>
          ) : (
            <p className="signup-footer-text">
              Already have an account?{' '}
              <span className="signup-highlight" onClick={() => { setIsSignup(false); setError(null); }}>
                Login
              </span>
            </p>
          )}

          {/* Card Badges at bottom */}
          <div className="login-footer-badges">
            <div className="login-badge-item">
              <Sprout size={16} />
              <span>Premium Quality</span>
            </div>
            <div className="login-badge-item">
              <Truck size={16} />
              <span>Track Orders</span>
            </div>
            <div className="login-badge-item">
              <ShieldCheck size={16} />
              <span>Secure System</span>
            </div>
          </div>
        </form>
      </div>

      {/* Styled specifically for the login layout */}
      <style>{`
        .login-page {
          width: 100vw;
          height: 100vh;
          background: linear-gradient(rgba(18, 41, 21, 0.45), rgba(18, 41, 21, 0.7)), 
                      url('/farm_backdrop.png') no-repeat center center;
          background-size: cover;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
        }

        .login-card-container {
          width: 100%;
          max-width: 480px;
          animation: fadeIn 0.6s ease-out;
        }

        .login-card {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.45);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
          border-radius: 24px;
          padding: 2.5rem;
          display: flex;
          flex-direction: column;
        }

        .login-logo-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .coop-logo-circle {
          width: 68px;
          height: 68px;
          background-color: var(--coop-green-light);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.75rem;
          color: #ffffff;
          box-shadow: 0 4px 10px rgba(45, 90, 39, 0.3);
        }

        .coop-logo-icon {
          color: #ffffff;
        }

        .coop-name-primary {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--coop-green-dark);
          letter-spacing: 0.5px;
          margin-bottom: 0.1rem;
        }

        .coop-name-secondary {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--coop-green-medium);
          letter-spacing: 2px;
          margin-bottom: 0.75rem;
        }

        .divider-line {
          width: 60px;
          height: 3px;
          background-color: var(--coop-green-light);
          margin-bottom: 0.5rem;
          border-radius: 2px;
        }

        .system-subtitle {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-secondary);
          letter-spacing: 1px;
        }

        .welcome-text-container {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .welcome-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--coop-green-dark);
        }

        .welcome-subtitle {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-top: 0.1rem;
        }

        .login-error-alert {
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--danger);
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 1.25rem;
          border: 1px solid rgba(239, 68, 68, 0.2);
          text-align: center;
        }

        .login-input-group {
          margin-bottom: 1.25rem;
        }

        .login-input-label {
          display: block;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--coop-green-dark);
          margin-bottom: 0.4rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .login-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .login-input-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-secondary);
          pointer-events: none;
        }

        .login-field {
          width: 100%;
          padding: 0.85rem 1rem 0.85rem 2.75rem;
          border-radius: 12px;
          border: 1.5px solid var(--border-color);
          background-color: rgba(255, 255, 255, 0.75);
          outline: none;
          font-size: 0.95rem;
          transition: all 0.3s ease;
          color: var(--text-primary);
        }
        .login-field:focus {
          border-color: var(--coop-green-light);
          box-shadow: 0 0 0 4px rgba(45, 90, 39, 0.12);
          background-color: #ffffff;
        }

        .select-field {
          appearance: none;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 1rem center;
          background-size: 1.2em;
          padding-right: 2.5rem;
          cursor: pointer;
        }

        .login-actions-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;
          margin-bottom: 1.5rem;
        }

        .remember-me-checkbox {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          color: var(--text-secondary);
          font-weight: 500;
        }
        .remember-me-checkbox input {
          width: 16px;
          height: 16px;
          accent-color: var(--coop-green-light);
        }

        .forgot-password-link {
          color: var(--coop-green-light);
          font-weight: 600;
          transition: color 0.2s;
        }
        .forgot-password-link:hover {
          color: var(--coop-green-dark);
          text-decoration: underline;
        }

        .login-submit-btn {
          width: 100%;
          padding: 0.95rem;
          background-color: var(--coop-green-light);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          box-shadow: 0 4px 12px rgba(45, 90, 39, 0.25);
        }
        .login-submit-btn:hover {
          background-color: var(--coop-green-dark);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(45, 90, 39, 0.35);
        }
        .login-submit-btn:disabled {
          background-color: var(--text-light);
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .signup-footer-text {
          text-align: center;
          font-size: 0.85rem;
          margin-top: 1.25rem;
          color: var(--text-secondary);
          font-weight: 500;
        }

        .signup-highlight {
          color: var(--coop-green-light);
          font-weight: 700;
          cursor: pointer;
        }
        .signup-highlight:hover {
          text-decoration: underline;
        }

        .login-footer-badges {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid var(--border-color);
          margin-top: 1.75rem;
          padding-top: 1.25rem;
          gap: 0.5rem;
        }

        .login-badge-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.65rem;
          color: var(--text-secondary);
          font-weight: 700;
          text-align: center;
          flex: 1;
        }
        .login-badge-item svg {
          color: var(--coop-green-light);
        }

        .animate-spin-icon {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;
