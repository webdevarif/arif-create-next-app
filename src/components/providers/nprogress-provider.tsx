'use client';

import { useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import NProgress from 'nprogress';

// Configure NProgress
NProgress.configure({
  minimum: 0.3,
  easing: 'ease',
  speed: 500,
  showSpinner: true,
  trickleSpeed: 200,
  template: '<div class="bar" role="bar"><div class="peg"></div></div><div class="spinner" role="spinner"><div class="spinner-icon"></div></div>'
});

function NProgressComponent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Complete progress when route changes
    NProgress.done();
  }, [pathname, searchParams]);

  useEffect(() => {
    // Handle browser navigation events
    const handleStart = () => {
      NProgress.start();
    };

    const handleComplete = () => {
      NProgress.done();
    };

    const handleError = () => {
      NProgress.done();
    };

    // Listen to browser navigation events
    window.addEventListener('beforeunload', handleStart);
    window.addEventListener('popstate', handleComplete);
    
    // Handle form submissions
    const handleFormSubmit = (event: SubmitEvent) => {
      // Only start progress for forms that don't have data-no-progress attribute
      const form = event.target as HTMLFormElement;
      if (form && !form.hasAttribute('data-no-progress')) {
        NProgress.start();
      }
    };

    // Handle fetch requests (global override)
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      // Check if this fetch should trigger progress
      const url = args[0];
      const shouldShowProgress = typeof url === 'string' && 
        (url.startsWith('/api/') || url.startsWith('http'));
      
      if (shouldShowProgress) {
        NProgress.start();
      }
      
      try {
        const response = await originalFetch(...args);
        return response;
      } finally {
        if (shouldShowProgress) {
          NProgress.done();
        }
      }
    };

    // Add event listeners
    document.addEventListener('submit', handleFormSubmit);
    
    // Cleanup
    return () => {
      window.removeEventListener('beforeunload', handleStart);
      window.removeEventListener('popstate', handleComplete);
      document.removeEventListener('submit', handleFormSubmit);
      
      // Restore original fetch
      window.fetch = originalFetch;
      
      NProgress.done();
    };
  }, []);

  return <>{children}</>;
}

export default function NProgressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <NProgressComponent>{children}</NProgressComponent>
    </Suspense>
  );
}

// Hook for manual progress control
export const useNProgress = () => {
  const start = () => NProgress.start();
  const done = () => NProgress.done();
  const inc = (amount?: number) => NProgress.inc(amount);
  const set = (value: number) => NProgress.set(value);

  return { start, done, inc, set };
};

// HOC for components that need loading states
export const withNProgress = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) => {
  const WithNProgressComponent = (props: P) => {
    const { start, done } = useNProgress();

    useEffect(() => {
      start();
      return () => {
        done();
      };
    }, [start, done]);

    return <WrappedComponent {...props} />;
  };

  WithNProgressComponent.displayName = `withNProgress(${WrappedComponent.displayName || WrappedComponent.name})`;
  
  return WithNProgressComponent;
};

// Utility function to disable NProgress for specific elements
export const disableNProgress = (element: HTMLElement) => {
  element.setAttribute('data-no-progress', 'true');
};

// Utility function to enable NProgress for specific elements
export const enableNProgress = (element: HTMLElement) => {
  element.removeAttribute('data-no-progress');
};