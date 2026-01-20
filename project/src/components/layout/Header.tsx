import React from 'react';
import { Navigation, User, Bell, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useState, useRef } from 'react';

// Notification bus with types
export type NotificationHandler = (notification: string) => void;
export const notificationBus = {
  listeners: [] as NotificationHandler[],
  subscribe(fn: NotificationHandler) { this.listeners.push(fn); },
  notify(notification: string) { this.listeners.forEach(fn => fn(notification)); }
};

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState<string[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  // Listen for notifications from anywhere
  React.useEffect(() => {
    const handler: NotificationHandler = (notification) => {
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(count => count + 1);
    };
    notificationBus.subscribe(handler);
    return () => {
      notificationBus.listeners = notificationBus.listeners.filter(fn => fn !== handler);
    };
  }, []);

  // Mark all as read when dropdown is opened
  React.useEffect(() => {
    if (showDropdown && unreadCount > 0) {
      setUnreadCount(0);
    }
  }, [showDropdown, unreadCount]);

  // Close dropdown on outside click
  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    if (showDropdown) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showDropdown]);

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg flex items-center justify-center">
                <Navigation className="w-5 h-5 text-white" />
              </div>
              <h1 className="ml-3 text-xl font-bold text-gray-900">TransitHub</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative" ref={bellRef}>
              <button
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors relative"
                onClick={() => setShowDropdown(v => !v)}
                aria-label="Notifications"
              >
              <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
            </button>
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  <div className="p-3 border-b font-semibold text-gray-700">Notifications</div>
                  <ul className="max-h-60 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <li className="p-4 text-gray-500 text-center">No notifications</li>
                    ) : notifications.map((n, i) => (
                      <li key={i} className="p-3 border-b last:border-b-0 text-sm text-gray-800">{n}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              title="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};