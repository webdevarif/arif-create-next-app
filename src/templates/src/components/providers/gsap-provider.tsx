'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';

export default function GsapProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Configure GSAP defaults
    gsap.defaults({
      duration: 0.3,
      ease: 'power2.out',
    });

    // Register GSAP plugins if needed
    // gsap.registerPlugin(ScrollTrigger, TextPlugin);
  }, []);

  return <>{children}</>;
}
