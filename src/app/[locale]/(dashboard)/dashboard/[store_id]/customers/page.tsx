import MenuCard from '@/components/app-sidebar/menu-card';
import { Metadata } from 'next';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import { auth } from '@/app/[locale]/lib/auth';
import { redirect } from 'next/navigation';
import { StoreService } from '@/app/[locale]/services/main';
import StoreLayout from '@/components/layouts/StoreLayout';
import PageWrapper from './page-wrapper';
import CustomerTable from './customer-table';
import Heading from './heading';
import { notFound } from 'next/navigation';

export const metadata = allPagesMetadata.stores;

const StoreDetailPage = async ({ params }: { params: Promise<{ store_id: string }> }) => {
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

export default StoreDetailPage;