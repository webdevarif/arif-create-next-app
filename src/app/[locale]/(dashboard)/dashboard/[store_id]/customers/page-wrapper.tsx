'use client';
import { useState } from 'react';
import { StoreEntityData } from '@/app/[locale]/types';
import { ProductData } from '@/app/[locale]/types';
import Heading from './heading';
import CustomersTable from './customer-table';

interface WrapperProps {
  store: StoreEntityData | null;
  storeId: number;
}

const PageWrapper = ({ store, storeId }: WrapperProps) => {
  const [customerAdded, setCustomerAdded] = useState(false);

  const handleCustomerAdded = () => {
    console.log('[PAGE_WRAPPER] Customer added event triggered');
    setCustomerAdded(true);
    // Reset after a longer delay to allow the table to refresh
    setTimeout(() => {
      console.log('[PAGE_WRAPPER] Resetting customerAdded state');
      setCustomerAdded(false);
    }, 1000); // Increased from 100ms to 1000ms
  };

  return (
    <div className='space-y-10'>
      <Heading store={store} onCustomerAdded={handleCustomerAdded} />
      <div className='relative z-0'>
        <CustomersTable storeId={storeId} onCustomerAdded={customerAdded} />
      </div>
    </div>
  );
};

export default PageWrapper; 