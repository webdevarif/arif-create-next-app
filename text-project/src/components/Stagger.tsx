'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

interface StaggerProps {
  children: React.ReactNode;
  delay?: number;
  stagger?: number;
  className?: string;
}

export function Stagger({ 
  children, 
  delay = 0, 
  stagger = 0.1,
  className = ''
}: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (ref.current) {
      const elements = ref.current.children;
      
      gsap.set(elements, { 
        opacity: 0,
        y: 20
      });

      gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        delay,
        stagger,
        ease: "power2.out"
      });
    }
  }, { scope: ref });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}