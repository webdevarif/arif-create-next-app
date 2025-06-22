"use client";

import React, { createContext, useContext, useRef, useEffect } from 'react';
import Lenis from '@studio-freight/lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface LenisContextType {
  lenis: Lenis | null;
  createSmoothScroll: (element: HTMLElement, options?: any) => Lenis;
  destroySmoothScroll: (lenisInstance: Lenis) => void;
}

const LenisContext = createContext<LenisContextType | null>(null);

export const useLenis = () => {
  const context = useContext(LenisContext);
  if (!context) {
    throw new Error('useLenis must be used within a LenisProvider');
  }
  return context;
};

interface LenisProviderProps {
  children: React.ReactNode;
}

export const LenisProvider: React.FC<LenisProviderProps> = ({ children }) => {
  const lenisInstances = useRef<Map<string, Lenis>>(new Map());

  const createSmoothScroll = (element: HTMLElement, options: any = {}) => {
    const defaultOptions = {
      wrapper: element,
      content: element,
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

    const lenis = new Lenis(defaultOptions);

    // GSAP integration
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return lenis;
  };

  const destroySmoothScroll = (lenisInstance: Lenis) => {
    if (lenisInstance) {
      lenisInstance.destroy();
    }
  };

  const value: LenisContextType = {
    lenis: null,
    createSmoothScroll,
    destroySmoothScroll,
  };

  return (
    <LenisContext.Provider value={value}>
      {children}
    </LenisContext.Provider>
  );
}; 