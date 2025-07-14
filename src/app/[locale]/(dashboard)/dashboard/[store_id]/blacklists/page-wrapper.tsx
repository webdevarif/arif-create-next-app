'use client';
import { useState } from 'react';
import { StoreEntityData } from '@/app/[locale]/types';
import Heading from './heading';
import BlacklistTable from './blacklist-table';

interface WrapperProps {
  store: StoreEntityData | null;
  storeId: number;
}

const PageWrapper = ({ store, storeId }: WrapperProps) => {
  const [blacklistAdded, setBlacklistAdded] = useState(false);

  const handleBlacklistAdded = () => {
    console.log('[PAGE_WRAPPER] Blacklist added event triggered');
    setBlacklistAdded(true);
    // Reset after a longer delay to allow the table to refresh
    setTimeout(() => {
      console.log('[PAGE_WRAPPER] Resetting blacklistAdded state');
      setBlacklistAdded(false);
    }, 1000); // Increased from 100ms to 1000ms
  };

  return (
    <div className='space-y-10'>
      <Heading store={store} onBlacklistAdded={handleBlacklistAdded} />
      <div className='relative z-0'>
        <BlacklistTable storeId={storeId} onBlacklistAdded={blacklistAdded} />
      </div>
    </div>
  );
};

export default PageWrapper; 