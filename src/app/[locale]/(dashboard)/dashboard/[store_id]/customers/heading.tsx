'use client';
import React, { useState } from 'react';
import { cn } from '@/app/[locale]/lib/utils';
import { StoreEntityData } from '@/app/[locale]/types';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import AddCustomerForm from '@/app/[locale]/_components/forms/customerForms/add-customer-form';

interface HeadingProps {
  className?: string;
  store: StoreEntityData | null;
  onCustomerAdded?: () => void;
}

const Heading = ({ className, store, onCustomerAdded }: HeadingProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleCustomerAdded = () => {
    setIsOpen(false); // Close the form
    onCustomerAdded?.(); // Trigger table refresh
  };
  
  return (
    <div className={cn(`space-y-6 relative z-10`, className)}>
        {/* HEADING */}
        <div className={cn(`flex justify-between items-center`)}>
          <div className="">
            <h2 className="text-xl xl:text-[28px] mb-2 font-semibold">Customers</h2>
            <p className="text-sm text-muted-foreground">
              View and manage customers for {store?.name}
            </p>
          </div>
          <Button variant="primary" className="flex items-center gap-2" onClick={() => setIsOpen(!isOpen)}>
              <Icons.plus className="h-4 w-4" />
              <span>Add Customer</span>
          </Button>
        </div>
        {isOpen && <AddCustomerForm store={store || null} onSuccess={handleCustomerAdded} />}
    </div>
  )
}

export default Heading;