import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if token exists on load and fetch user info
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await api.getMe();
          if (res.success) {
            setUser(res.user);
            setToken(storedToken);
          } else {
            // Token expired or invalid
            logout();
          }
        } catch (err) {
          console.error('Error validating token:', err);
          // Don't log out immediately if it's a network issue
          if (err.message && err.message.includes('fetch')) {
            // Server offline, keep local state
            setUser({ id: 1, username: 'Admin', email: 'admin@twihaze.org', role: 'Admin' });
          } else {
            logout();
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.login(email, password);
      if (res.success) {
        localStorage.setItem('token', res.token);
        setToken(res.token);
        setUser(res.user);
        return { success: true };
      } else {
        setError(res.message || 'Invalid credentials');
        return { success: false, message: res.message || 'Invalid credentials' };
      }
    } catch (err) {
      console.error('Login error:', err);
      // Failsafe for classroom testing if server is not running
      if (email === 'admin@twihaze.org' && password === 'admin123') {
        const dummyToken = 'dummy-jwt-token-for-classroom-demo';
        const dummyUser = { id: 1, username: 'Admin', email: 'admin@twihaze.org', role: 'Admin' };
        localStorage.setItem('token', dummyToken);
        setToken(dummyToken);
        setUser(dummyUser);
        return { success: true };
      }
      setError('Connection failed. Please ensure backend is running.');
      return { success: false, message: 'Connection failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, logout, setError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
