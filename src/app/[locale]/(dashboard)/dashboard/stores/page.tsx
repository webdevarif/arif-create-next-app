import { getDashboardMenusByKeys } from '@/app/[locale]/lib/routes';
import DashLayout from '@/components/layouts/DashLayout';
import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import Heading from './heading';
import { StoreService } from '@/app/[locale]/services/main';
import { auth } from '@/app/[locale]/lib/auth';
import { redirect } from 'next/navigation';
import StoreTable from './store-table';
import { Icons } from '@/components/icons';
import { Card, CardContent } from '@/components/ui/card';
import { getTranslations } from 'next-intl/server';

export const metadata = allPagesMetadata.stores;

const StoresPage = async () => {
  const t = await getTranslations();
  const dashMenus = getDashboardMenusByKeys(t);
  
  const session = await auth();
  if (!session?.user?.id) {
    return redirect('/login');  
  }
  const ownerId = parseInt(session.user.id, 10);
  const stores = await StoreService.getStoresByOwner(ownerId);
  console.log('stores from StoreService', stores);
  
  const serializedStores = stores.map(serializeStore);
  
  return (
    <DashLayout
      sidebarFooter={<MenuCard />}
      >
        <div className='space-y-10'>
          <Heading/>
          <StoreTable initialStores={serializedStores} />
        </div>
    </DashLayout> 
  );
};

const serializeStore = (store: any) => ({
  ...store,
  created_at: store.created_at ? new Date(store.created_at).toISOString() : null,
  updated_at: store.updated_at ? new Date(store.updated_at).toISOString() : null,
});

export default StoresPage;