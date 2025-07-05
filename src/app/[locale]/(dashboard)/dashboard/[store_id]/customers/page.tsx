import MenuCard from '@/components/app-sidebar/menu-card';
import { Metadata } from 'next';
import { allPagesMetadata } from '@/lib/seo';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StoreService } from '@/services/main';
import StoreLayout from '@/components/layouts/StoreLayout';
import PageWrapper from './page-wrapper';
import CustomerTable from './customer-table';
import Heading from './heading';

export const metadata = allPagesMetadata.stores;

const StoreDetailPage = async ({ params }: { params: Promise<{ store_id: string }> }) => {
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

export default StoreDetailPage;