"use client";
import { cn } from '@/lib/utils';
import React, { useEffect, useRef, ReactNode } from 'react';
import Scrollbar from 'smooth-scrollbar';
import OverscrollPlugin from 'smooth-scrollbar/plugins/overscroll';

interface SmoothScrollbarProps {
  children: ReactNode;
  damping?: number;
  thumbMinSize?: number;
  renderByPixels?: boolean;
  alwaysShowTracks?: boolean;
  continuousScrolling?: boolean;
  className?: string; // Optional class name prop
}

const SmoothScrollbar: React.FC<SmoothScrollbarProps> = ({
  children,
  damping = 0.1,
  thumbMinSize = 20,
  renderByPixels = true,
  alwaysShowTracks = false,
  continuousScrolling = true,
  className,
}) => {
  const scrollbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollbarRef.current) {
      Scrollbar.use(OverscrollPlugin);
      const scrollbar = Scrollbar.init(scrollbarRef.current, {
        damping,
        thumbMinSize,
        renderByPixels,
        alwaysShowTracks,
        continuousScrolling,
      });
      return () => {
        scrollbar.destroy();
      };
    }
  }, [damping, thumbMinSize, renderByPixels, alwaysShowTracks, continuousScrolling]);

  return (
    <div
      ref={scrollbarRef}
      className={cn('overflow-hidden', className)}
    >
      {children}
    </div>
  );
};

export default SmoothScrollbar;
