'use client';

import { useStore } from '@/hooks/useStore';
import React from 'react';
import Loading from '@/app/[locale]/_components/common/loading';
import Error from '@/app/[locale]/_components/common/error';
import { StoreCard } from './store-card';
import EmptyState from '@/app/[locale]/_components/common/empty-state';

const WebsitesList = () => {
  const { stores, isLoadingStores, storesError } = useStore();

  if (isLoadingStores) {
    return <Loading title="Loading websites..." />;
  }

  if (storesError) {
    return <Error title="Failed to load websites" message={storesError.message} />;
  }

  if (!stores || stores.length === 0) {
    return (
        <EmptyState
            title="No websites yet"
            description="You haven't added any websites. Add one to get started."
        />
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {stores.map((store) => (
        <StoreCard key={store.id} store={store} />
      ))}
    </div>
  );
};

export default WebsitesList; 