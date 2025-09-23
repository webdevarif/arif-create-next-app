'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function GsapProvider({ children }: { children: React.ReactNode }) {
  useGSAP(() => {
    // Set default GSAP settings
    gsap.defaults({ 
      ease: "power2.inOut",
      duration: 0.8
    });

    // Initialize ScrollTrigger
    ScrollTrigger.refresh();
  });

  return <>{children}</>;
}