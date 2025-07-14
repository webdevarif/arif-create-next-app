'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useNProgressRouter } from '@/app/[locale]/hooks/useNProgress';
import { ButtonProps } from '@/components/ui/button';
import { ReactNode, MouseEvent } from 'react';

interface NProgressButtonProps extends Omit<ButtonProps, 'onClick'> {
  href?: string;
  replace?: boolean;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  children: ReactNode;
}

export const NProgressButton = ({ 
  href, 
  replace = false, 
  onClick, 
  children, 
  disabled,
  ...props 
}: NProgressButtonProps) => {
  const router = useRouter();
  const { navigateWithProgress } = useNProgressRouter();

  const handleClick = async (e: MouseEvent<HTMLButtonElement>) => {
    // If there's a custom onClick handler, execute it first
    if (onClick) {
      await onClick(e);
      
      // If the custom handler prevented default, don't navigate
      if (e.defaultPrevented) {
        return;
      }
    }

    // Navigate if href is provided
    if (href && !disabled) {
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
    }
  };

  return (
    <Button 
      onClick={handleClick} 
      disabled={disabled}
      {...props}
    >
      {children}
    </Button>
  );
};

// Export as default for easier imports
export default NProgressButton; 