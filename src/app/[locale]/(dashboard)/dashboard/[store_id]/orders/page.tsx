import MenuCard from '@/components/app-sidebar/menu-card';
import { Store } from '@/types';
import { allPagesMetadata } from '@/lib/seo';
import Heading from './heading';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import StoreLayout from '@/components/layouts/StoreLayout';
import PageWrapper from './page-wrapper';
import { StoreService } from '@/services/data';

export const metadata = allPagesMetadata.stores;

const StoreOrderPage = async ({ params }: { params: Promise<{ store_id: string }> }) => {
  const { store_id } = await params;
  
  const store = await StoreService.getStoreById(parseInt(store_id, 10));
  const session = await auth();
  if (!session?.user?.id) {
    return redirect('/login');  
  }
  
  return (
    <StoreLayout
      storeId={parseInt(store_id, 10)}
      sidebarFooter={<MenuCard />}
      >
        {store && store.id && <PageWrapper store={store} storeId={parseInt(store_id, 10)} />}
    </StoreLayout> 
  );
};

export default StoreOrderPage;