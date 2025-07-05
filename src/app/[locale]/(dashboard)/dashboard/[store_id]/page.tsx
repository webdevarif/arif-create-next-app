import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/lib/seo';
import Heading from './heading';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StoreService } from '@/services/main';
import StoreLayout from '@/components/layouts/StoreLayout';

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
        <div className='space-y-10'>
          {store && store.id && <Heading store={store}/>}
        </div>
    </StoreLayout> 
  );
};

export default StoreDetailPage;