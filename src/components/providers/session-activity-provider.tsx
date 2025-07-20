'use client';

import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { updateLastActivity, selectIsAuthenticated, selectIsSessionExpired } from '@/store/authSlice';
import { useAuth } from '@/app/[locale]/hooks/useAuth';

interface SessionActivityProviderProps {
  children: React.ReactNode;
  sessionTimeout?: number; // in milliseconds, default 24 hours
  activityTimeout?: number; // in milliseconds, default 30 minutes
}

const SessionActivityProvider: React.FC<SessionActivityProviderProps> = ({
  children,
  sessionTimeout = 24 * 60 * 60 * 1000, // 24 hours
  activityTimeout = 30 * 60 * 1000, // 30 minutes
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { signOut } = useAuth();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isSessionExpired = useSelector(selectIsSessionExpired);
  const lastActivityRef = useRef<number>(Date.now());
  const activityCheckIntervalRef = useRef<NodeJS.Timeout>();
  const sessionCheckIntervalRef = useRef<NodeJS.Timeout>();

  // Track user activity
  const updateActivity = () => {
    if (isAuthenticated) {
      lastActivityRef.current = Date.now();
      dispatch(updateLastActivity());
    }
  };

  // Check for inactivity
  const checkInactivity = () => {
    if (!isAuthenticated) return;

    const now = Date.now();
    const timeSinceLastActivity = now - lastActivityRef.current;

    if (timeSinceLastActivity > activityTimeout) {
      console.log('[SessionActivity] User inactive for too long, logging out');
      signOut('/login?reason=inactivity');
    }
  };

  // Check for session expiry
  const checkSessionExpiry = () => {
    if (!isAuthenticated) return;

    if (isSessionExpired) {
      console.log('[SessionActivity] Session expired, logging out');
      signOut('/login?reason=expired');
    }
  };

  // Set up activity tracking
  useEffect(() => {
    if (!isAuthenticated) {
      // Clear intervals when not authenticated
      if (activityCheckIntervalRef.current) {
        clearInterval(activityCheckIntervalRef.current);
      }
      if (sessionCheckIntervalRef.current) {
        clearInterval(sessionCheckIntervalRef.current);
      }
      return;
    }

    // Update activity on mount
    updateActivity();

    // Set up activity check interval (check every minute)
    activityCheckIntervalRef.current = setInterval(checkInactivity, 60 * 1000);

    // Set up session expiry check interval (check every 5 minutes)
    sessionCheckIntervalRef.current = setInterval(checkSessionExpiry, 5 * 60 * 1000);

    // Track user activity events
    const activityEvents = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
      'focus',
    ];

    const handleActivity = () => {
      updateActivity();
    };

    // Add event listeners
    activityEvents.forEach(event => {
      document.addEventListener(event, handleActivity, { passive: true });
    });

    // Cleanup function
    return () => {
      if (activityCheckIntervalRef.current) {
        clearInterval(activityCheckIntervalRef.current);
      }
      if (sessionCheckIntervalRef.current) {
        clearInterval(sessionCheckIntervalRef.current);
      }

      // Remove event listeners
      activityEvents.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, [isAuthenticated, dispatch, signOut, isSessionExpired, activityTimeout]);

  // Handle visibility change (tab switching)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && isAuthenticated) {
        updateActivity();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated]);

  // Handle beforeunload (page refresh/close)
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (isAuthenticated) {
        updateActivity();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isAuthenticated]);

  return <>{children}</>;
};

export default SessionActivityProvider; 