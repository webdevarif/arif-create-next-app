'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function SessionActivityProvider({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  const { data: session } = useSession();

  useEffect(() => {
    if (!session) return;

    // Track user activity for session management
    const handleActivity = () => {
      // You can implement session activity tracking here
      // For example, update last activity timestamp in database
    };

    // Add event listeners for user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
    };
  }, [session]);

  return <>{children}</>;
}
