'use client';
import React, { useState } from 'react';
import { cn } from '@/app/[locale]/lib/utils';
import { StoreEntityData } from '@/types';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';

interface HeadingProps {
  className?: string;
  store: StoreEntityData | null;
  onCustomerAdded?: () => void;
}

const Heading = ({ className, store, onCustomerAdded }: HeadingProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleOrderAdded = () => {
    setIsOpen(false); // Close the form
    onCustomerAdded?.(); // Trigger table refresh
  };
  
  return (
    <div className={cn(`space-y-6`, className)}>
        {/* HEADING */}
        <div className={cn(`flex justify-between items-center`)}>
          <div className="">
            <h2 className="text-xl xl:text-[28px] mb-2 font-semibold">Settings</h2>
            <p className="text-sm text-muted-foreground">
              View and manage settings for {store?.name}
            </p>
          </div>
        </div>
    </div>
  )
}

export default Heading;