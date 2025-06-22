'use client';
import React, { useState } from 'react';
import AddStoreForm from '@/app/[locale]/_components/forms/storeForms/add-store-form';
import { Icons } from '@/components/common/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HeadingProps {
  className?: string;
}

const Heading = ({ className }: HeadingProps) => {
    const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={cn(`space-y-6`, className)}>
        {/* HEADING */}
        <div className={cn(`flex justify-between items-center`)}>
            <h2 className="text-xl xl:text-[28px] font-semibold">Stores</h2>
            <Button variant="primary" className="flex items-center gap-2" onClick={() => setIsOpen(!isOpen)}>
                <Icons.plus className="h-4 w-4" />
                <span>Add Store</span>
            </Button>
        </div>
        {isOpen && <AddStoreForm />}
    </div>
  )
}

export default Heading;