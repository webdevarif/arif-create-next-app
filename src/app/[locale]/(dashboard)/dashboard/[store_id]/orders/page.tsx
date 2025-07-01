import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/utils/seo';
import Heading from './heading';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StoreService } from '@/services/StoreService';
import StoreLayout from '@/components/layouts/StoreLayout';
import PageWrapper from './page-wrapper';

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
      <PageWrapper store={store} storeId={parseInt(store_id, 10)} />
    </StoreLayout> 
  );
};

export default StoreOrderPage;