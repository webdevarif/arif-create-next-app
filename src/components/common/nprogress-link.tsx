'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useNProgressRouter } from '@/app/[locale]/hooks/useNProgress';
import { ReactNode, MouseEvent } from 'react';

interface NProgressLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  passHref?: boolean;
  [key: string]: any;
}

export const NProgressLink = ({ 
  href, 
  children, 
  onClick, 
  replace = false,
  ...props 
}: NProgressLinkProps) => {
  const router = useRouter();
  const { navigateWithProgress } = useNProgressRouter();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Call the original onClick if provided
    onClick?.(e);
    
    // Don't interfere with default behavior for:
    // - External links
    // - Links with modifiers (ctrl, cmd, shift)
    // - Right clicks
    // - Links that preventDefault
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.nativeEvent.which === 2 ||
      href.startsWith('http') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    ) {
      return;
    }

    // Prevent default navigation
    e.preventDefault();

    // Use NProgress navigation
    navigateWithProgress(
      () => {
        if (replace) {
          router.replace(href);
        } else {
          router.push(href);
        }
      },
      {
        onStart: () => {
          // Optional: Add any start logic here
        },
        onComplete: () => {
          // Optional: Add any completion logic here
        }
      }
    );
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
};

// Export as default for easier imports
export default NProgressLink; 