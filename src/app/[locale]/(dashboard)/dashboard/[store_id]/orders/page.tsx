import MenuCard from '@/components/app-sidebar/menu-card';
import { Store } from '@/app/[locale]/types';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import Heading from './heading';
import { auth } from '@/app/[locale]/lib/auth';
import { redirect } from 'next/navigation';
import StoreLayout from '@/components/layouts/StoreLayout';
import PageWrapper from './page-wrapper';
import { StoreService } from '@/app/[locale]/services/main';
import { notFound } from 'next/navigation';

export const metadata = allPagesMetadata.stores;

const StoreOrderPage = async ({ params }: { params: Promise<{ store_id: string }> }) => {
  const { store_id } = await params;
  
  const session = await auth();
  if (!session?.user?.id) {
    return redirect('/login');  
  }

  const ownerId = parseInt(session.user.id, 10);
  const store = await StoreService.getStoreByIdAndOwnerId(parseInt(store_id, 10), ownerId);
  
  // If store doesn't exist or user doesn't own it, show 404
  if (!store) {
    notFound();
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