'use client';
import React, { useState } from 'react';
import { cn } from '@/app/[locale]/lib/utils';
import { StoreEntityData } from '@/app/[locale]/types';

interface HeadingProps {
  className?: string;
  store: StoreEntityData | null;
}

const Heading = ({ className, store }: HeadingProps) => {
    const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={cn(`space-y-6`, className)}>
        {/* HEADING */}
        <div className={cn(`flex justify-between items-center`)}>
            <h2 className="text-xl xl:text-[28px] font-semibold">{store?.name}</h2>
        </div>
    </div>
  )
}

export default Heading;