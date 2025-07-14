'use client';
import { StoreEntityData } from '@/app/[locale]/types';
import { useOrders } from '@/app/[locale]/hooks/useOrder';
import Heading from './heading';
import OrdersTable from './order-table';

interface WrapperProps {
  store: StoreEntityData | null;
  storeId: number;
}

const PageWrapper = ({ store, storeId }: WrapperProps) => {
  // Use the orders hook to get the mutate function for refreshing the table
  const { mutate } = useOrders(storeId.toString(), 1, 20);

  const handleOrderAdded = () => {
    // Refresh the orders table after a new order is added
    mutate();
  };

  return (
    <div className='space-y-10'>
      <Heading store={store} onCustomerAdded={handleOrderAdded} />
      <OrdersTable storeId={storeId} store={store} />
    </div>
  );
};

export default PageWrapper; 