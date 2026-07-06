import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from './NotificationContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);
  const { addToast, fetchNotifications } = useNotification();

  // Load user profile on startup if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const res = await axios.get('https://interviewiq-ai-pga1.onrender.com/api/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
          } else {
            logout();
          }
        } catch (err) {
          console.error('Failed to load user profile:', err);
          logout();
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  // Log in
  const login = async (email, password) => {
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        addToast('Welcome Back!', 'Login completed successfully.', 'success');
        fetchNotifications();
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      addToast('Error', errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  // Register
  const register = async (name, email, password) => {
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/auth/register', { name, email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        addToast('Registration Successful', 'Welcome to InterviewIQ AI!', 'success');
        fetchNotifications();
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed. Try a different email.';
      addToast('Registration Failed', errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  // Log out
  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    addToast('Goodbye', 'You have been logged out.', 'info');
  };

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/auth/forgot-password', { email });
      if (res.data.success) {
        addToast('Success', 'Reset code generated successfully.', 'success');
        return { success: true, resetToken: res.data.resetToken };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to request password reset.';
      addToast('Error', errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  // Reset password
  const resetPassword = async (resetToken, password) => {
    try {
      const res = await axios.post(`https://interviewiq-ai-pga1.onrender.com/api/auth/reset-password/${resetToken}`, { password });
      if (res.data.success) {
        addToast('Success', 'Your password was successfully updated.', 'success');
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to reset password. Link may have expired.';
      addToast('Error', errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  // Verify email
  const verifyEmail = async (verificationToken) => {
    try {
      const res = await axios.get(`https://interviewiq-ai-pga1.onrender.com/api/auth/verify-email/${verificationToken}`);
      if (res.data.success) {
        addToast('Verified!', 'Your email is now verified.', 'success');
        // Refresh profile if logged in
        if (token) {
          const profile = await axios.get('https://interviewiq-ai-pga1.onrender.com/api/auth/me');
          if (profile.data.success) {
            setUser(profile.data.user);
          }
        }
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Email verification link is invalid or expired.';
      addToast('Error', errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  // Sync user score/skills updates
  const syncProfile = async () => {
    if (token) {
      try {
        const res = await axios.get('https://interviewiq-ai-pga1.onrender.com/api/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
        }
      } catch (err) {
        console.error('Failed to sync profile:', err);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, forgotPassword, resetPassword, verifyEmail, syncProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
