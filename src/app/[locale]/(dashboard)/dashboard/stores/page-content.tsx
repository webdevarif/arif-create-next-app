import React from 'react';
import { StoreService } from '@/app/[locale]/services/main';
import { auth } from '@/app/[locale]/lib/auth';
import { redirect } from 'next/navigation';
import StoreTable from './store-table';

const pageContent = async () => {
  
  const session = await auth();
  if (!session?.user?.id) {
    return redirect('/login');  
  }
  const ownerId = parseInt(session.user.id, 10);
  const stores = await StoreService.getStoresByOwner(ownerId);
  
  const serializedStores = stores.map(serializeStore);

  return (
    <div className='space-y-10 p-4 lg:p-5'>
        <StoreTable initialStores={serializedStores} />
    </div>
  )
}

const serializeStore = (store: any) => ({
  ...store,
  created_at: store.created_at ? new Date(store.created_at).toISOString() : null,
  updated_at: store.updated_at ? new Date(store.updated_at).toISOString() : null,
});

export default pageContent;