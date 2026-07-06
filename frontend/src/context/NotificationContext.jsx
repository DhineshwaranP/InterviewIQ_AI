import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Add a temporary client-side toast alert
  const addToast = (title, message, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    
    // Auto remove toast after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch from DB
  const fetchNotifications = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await axios.get('https://interviewiq-ai-pga1.onrender.com/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setNotifications(res.data.data);
        setUnreadCount(res.data.data.filter((n) => !n.read).length);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const markAsRead = async (id) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await axios.put(`https://interviewiq-ai-pga1.onrender.com/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const markAllAsRead = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await axios.put('https://interviewiq-ai-pga1.onrender.com/api/notifications/read-all', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
        addToast('Success', 'All notifications marked as read', 'success');
      }
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  // Poll notifications every 30 seconds if logged in
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        toasts,
        addToast,
        removeToast,
        notifications,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead
      }}
    >
      {children}

      {/* Render active toasts at the top-right corner */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-lg shadow-lg border flex flex-col transition-all duration-350 transform translate-y-0 scale-100 ${
              toast.type === 'success'
                ? 'bg-blue-50 border-blue-200   text-blue-800 '
                : toast.type === 'warning'
                ? 'bg-amber-50 border-amber-200   text-amber-800 '
                : toast.type === 'error'
                ? 'bg-rose-50 border-rose-200   text-rose-800 '
                : 'bg-slate-50 border-slate-200   text-slate-800 '
            }`}
          >
            <div className="flex justify-between items-start">
              <span className="font-semibold text-sm">{toast.title}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-xs ml-4 opacity-70 hover:opacity-100 font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs mt-1 leading-relaxed">{toast.message}</p>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
