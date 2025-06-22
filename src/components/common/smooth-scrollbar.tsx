"use client";
import React, { useRef, useEffect } from 'react';
import { useLenis } from '@/components/providers/lenis-provider';

interface SmoothScrollbarProps {
  children: React.ReactNode;
  className?: string;
  options?: any;
}

export const SmoothScrollbar: React.FC<SmoothScrollbarProps> = ({ 
  children, 
  className = "", 
  options = {} 
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<any>(null);
  const { createSmoothScroll, destroySmoothScroll } = useLenis();

  useEffect(() => {
    if (scrollRef.current) {
      const defaultOptions = {
        wrapper: scrollRef.current,
        content: scrollRef.current,
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
        ...options
      };

      lenisRef.current = createSmoothScroll(scrollRef.current, defaultOptions);
    }

    return () => {
      if (lenisRef.current) {
        destroySmoothScroll(lenisRef.current);
      }
    };
  }, [createSmoothScroll, destroySmoothScroll, options]);

  return (
    <div 
      ref={scrollRef} 
      className={`smooth-scrollbar ${className}`}
      style={{ 
        overflow: 'auto',
        height: '100%',
        width: '100%'
      }}
    >
      {children}
    </div>
  );
};
