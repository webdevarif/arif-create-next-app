'use client';

import { useCallback, useEffect, useRef } from 'react';
import NProgress from 'nprogress';

interface UseNProgressOptions {
  autoStart?: boolean;
  delay?: number;
  minimum?: number;
}

export const useNProgress = (options: UseNProgressOptions = {}) => {
  const { autoStart = false, delay = 0, minimum = 0.3 } = options;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isStartedRef = useRef(false);

  const start = useCallback(() => {
    if (isStartedRef.current) return;
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      NProgress.set(minimum);
      NProgress.start();
      isStartedRef.current = true;
    }, delay);
  }, [delay, minimum]);

  const done = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    if (isStartedRef.current) {
      NProgress.done();
      isStartedRef.current = false;
    }
  }, []);

  const inc = useCallback((amount?: number) => {
    if (isStartedRef.current) {
      NProgress.inc(amount);
    }
  }, []);

  const set = useCallback((value: number) => {
    if (isStartedRef.current) {
      NProgress.set(value);
    }
  }, []);

  // Auto-start if enabled
  useEffect(() => {
    if (autoStart) {
      start();
    }

    // Cleanup on unmount
    return () => {
      done();
    };
  }, [autoStart, start, done]);

  return { start, done, inc, set };
};

// Hook for API calls with NProgress
export const useNProgressFetch = () => {
  const { start, done } = useNProgress({ delay: 100 });

  const fetchWithProgress = useCallback(async <T>(
    fetchFn: () => Promise<T>,
    options?: {
      onStart?: () => void;
      onComplete?: () => void;
      onError?: (error: Error) => void;
    }
  ): Promise<T> => {
    try {
      start();
      options?.onStart?.();
      
      const result = await fetchFn();
      
      options?.onComplete?.();
      return result;
    } catch (error) {
      options?.onError?.(error as Error);
      throw error;
    } finally {
      done();
    }
  }, [start, done]);

  return { fetchWithProgress };
};

// Hook for form submissions with NProgress
export const useNProgressForm = () => {
  const { start, done } = useNProgress({ delay: 50 });

  const submitWithProgress = useCallback(async <T>(
    submitFn: () => Promise<T>,
    options?: {
      onStart?: () => void;
      onSuccess?: (data: T) => void;
      onError?: (error: Error) => void;
      onComplete?: () => void;
    }
  ): Promise<T> => {
    try {
      start();
      options?.onStart?.();
      
      const result = await submitFn();
      
      options?.onSuccess?.(result);
      return result;
    } catch (error) {
      options?.onError?.(error as Error);
      throw error;
    } finally {
      done();
      options?.onComplete?.();
    }
  }, [start, done]);

  return { submitWithProgress };
};

// Hook for route changes with NProgress
export const useNProgressRouter = () => {
  const { start, done } = useNProgress({ delay: 100 });

  const navigateWithProgress = useCallback((
    navigationFn: () => void,
    options?: {
      onStart?: () => void;
      onComplete?: () => void;
    }
  ) => {
    try {
      start();
      options?.onStart?.();
      navigationFn();
    } catch (error) {
      done();
      throw error;
    }
  }, [start, done]);

  return { navigateWithProgress, start, done };
}; 