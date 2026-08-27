import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';

export const NotificationsDropdown: React.FC = () => {
  const { notifications, unreadCount, isDropdownOpen, setIsDropdownOpen, markAllRead } =
    useNotifications();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen, setIsDropdownOpen]);

  if (!isDropdownOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-12 w-80 md:w-96 bg-surface-container-lowest border border-surface-container-high rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in-up"
    >
      <div className="p-md bg-surface-container-low border-b border-surface-container-high flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-h4 text-h4 text-on-surface">Notifications</span>
          {unreadCount > 0 && (
            <span className="bg-secondary-container text-on-primary font-caption text-caption px-2 py-0.5 rounded-full font-bold">
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-primary hover:underline font-label-md text-label-md text-xs"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto divide-y divide-surface-container-high custom-scrollbar">
        {notifications.length === 0 ? (
          <div className="p-lg text-center text-on-surface-variant font-body-sm">
            <span className="material-symbols-outlined text-4xl mb-2 text-outline">
              notifications_off
            </span>
            <p>No notifications yet</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => {
                setIsDropdownOpen(false);
                if (notif.link_url) {
                  navigate(notif.link_url);
                }
              }}
              className={`p-md hover:bg-surface-container-low cursor-pointer transition-colors flex gap-3 items-start ${
                !notif.is_read ? 'bg-surface-container-lowest font-medium' : 'bg-surface/50 opacity-80'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${
                  notif.type === 'BOOKING_UPDATE'
                    ? 'bg-primary-fixed text-primary'
                    : notif.type === 'REMATCH'
                    ? 'bg-secondary-fixed text-secondary'
                    : 'bg-surface-container-high text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {notif.type === 'BOOKING_UPDATE'
                    ? 'build'
                    : notif.type === 'REMATCH'
                    ? 'sync'
                    : 'info'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-label-md text-label-md text-on-surface truncate">
                    {notif.title}
                  </h4>
                  {!notif.is_read && (
                    <span className="w-2 h-2 rounded-full bg-secondary-container shrink-0"></span>
                  )}
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
                  {notif.message}
                </p>
                <span className="font-caption text-[11px] text-outline mt-1 block">
                  {new Date(notif.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
