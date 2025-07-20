'use client';

import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { selectNotifications, removeExpiredNotifications } from '@/store/notificationSlice';
import { useNotification } from '@/app/[locale]/hooks/useNotification';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/app/[locale]/lib/utils';

const NotificationManager: React.FC = () => {
  const notifications = useSelector(selectNotifications);
  const { remove, removeExpired } = useNotification();
  const intervalRef = useRef<NodeJS.Timeout>();

  // Auto-remove expired notifications every second
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      removeExpired();
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [removeExpired]);

  // Auto-remove notifications with duration
  useEffect(() => {
    notifications.forEach((notification) => {
      if (notification.duration && notification.duration > 0) {
        const timeElapsed = Date.now() - notification.createdAt;
        if (timeElapsed >= notification.duration) {
          remove(notification.id);
        }
      }
    });
  }, [notifications, remove]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <Icons.check className="h-5 w-5 text-green-500" />;
      case 'error':
        return <Icons.close className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <Icons.alert className="h-5 w-5 text-yellow-500" />;
      case 'info':
        return <Icons.alertCircle className="h-5 w-5 text-blue-500" />;
      case 'loading':
        return <Icons.loader className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <Icons.alertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getNotificationStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950';
      case 'error':
        return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950';
      case 'info':
        return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950';
      case 'loading':
        return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950';
      default:
        return 'border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={cn(
            'relative p-4 rounded-lg border shadow-lg backdrop-blur-sm animate-in slide-in-from-right-2',
            getNotificationStyles(notification.type)
          )}
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {getNotificationIcon(notification.type)}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {notification.title}
              </h4>
              {notification.description && (
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {notification.description}
                </p>
              )}
              
              {notification.action && (
                <div className="mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={notification.action.onClick}
                    className="text-xs"
                  >
                    {notification.action.label}
                  </Button>
                </div>
              )}
            </div>
            
            {notification.dismissible && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => remove(notification.id)}
                className="flex-shrink-0 h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Icons.close className="h-4 w-4" />
              </Button>
            )}
          </div>
          
          {/* Progress bar for notifications with duration */}
          {notification.duration && notification.duration > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 rounded-b-lg overflow-hidden">
              <div
                className="h-full bg-current opacity-20 transition-all duration-1000 ease-linear"
                style={{
                  width: '0%',
                  animation: `shrink ${notification.duration / 1000}s linear forwards`
                }}
              />
            </div>
          )}
        </div>
      ))}
      
      <style jsx>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};

export default NotificationManager; 