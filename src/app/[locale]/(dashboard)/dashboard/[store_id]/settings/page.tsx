import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import { auth } from '@/app/[locale]/lib/auth';
import { redirect } from 'next/navigation';
import StoreLayout from '@/components/layouts/StoreLayout';
import { StoreService } from '@/app/[locale]/services/main';
import { notFound } from 'next/navigation';
import PageContent from './page-content';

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
      pageTitle={`${store.name}`}
      className="bg-card"
      storeId={parseInt(store_id, 10)}
      sidebarFooter={<MenuCard />}
      >
        <div className="p-4 lg:p-5">
          <PageContent store={store} storeId={parseInt(store_id, 10)} />
        </div>
    </StoreLayout> 
  );
};

export default StoreOrderPage;