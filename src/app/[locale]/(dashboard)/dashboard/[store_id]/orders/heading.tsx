'use client';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Store } from '@/types/storeTypes';
import { Badge } from '@/components/ui/badge';

interface HeadingProps {
  className?: string;
  store: Store | null;
}

const Heading = ({ className, store }: HeadingProps) => {
  return (
    <div className={cn(`space-y-6`, className)}>
        {/* HEADING */}
        <div className={cn(`flex justify-between items-center`)}>
          <div className="">
            <h2 className="text-xl xl:text-[28px] mb-2 font-semibold">Orders</h2>
            <p className="text-sm text-muted-foreground">
              View and manage orders for {store?.name}
            </p>
          </div>
        </div>
    </div>
  )
}

export default Heading;