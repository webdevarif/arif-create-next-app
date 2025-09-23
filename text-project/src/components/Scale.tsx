'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

interface ScaleProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  scale?: number;
  className?: string;
}

export function Scale({ 
  children, 
  delay = 0, 
  duration = 0.6, 
  scale = 0.8,
  className = ''
}: ScaleProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (ref.current) {
      const element = ref.current;
      
      gsap.set(element, { 
        scale,
        opacity: 0
      });

      gsap.to(element, {
        scale: 1,
        opacity: 1,
        duration,
        delay,
        ease: "back.out(1.7)"
      });
    }
  }, { scope: ref });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}