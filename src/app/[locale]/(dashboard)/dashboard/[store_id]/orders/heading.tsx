'use client';
import React, { useState } from 'react';
import { cn } from '@/app/[locale]/lib/utils';
import { StoreEntityData } from '@/app/[locale]/types';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import AddOrderForm from '@/app/[locale]/_components/forms/orderForms/add-order-form';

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
            <h2 className="text-xl xl:text-[28px] mb-2 font-semibold">Orders</h2>
            <p className="text-sm text-muted-foreground">
              View and manage orders for {store?.name}
            </p>
          </div>
          <Button variant="primary" className="flex items-center gap-2" onClick={() => setIsOpen(!isOpen)}>
              <Icons.plus className="h-4 w-4" />
              <span>Add Order</span>
          </Button>
        </div>
        {isOpen && store && store.id && <AddOrderForm store={store} onSuccess={handleOrderAdded} />}
    </div>
  )
}

export default Heading;