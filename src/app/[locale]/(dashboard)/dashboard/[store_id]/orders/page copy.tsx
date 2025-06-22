"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button"
import { AddOrderModal } from "@/app/[locale]/_components/modals/AddOrderModal";
import { useParams } from "next/navigation";
import { useOrders } from "@/hooks/useOrder";
import { OrdersTable } from "@/app/[locale]/(dashboard)/_components/orders-table";
import { Pagination } from "@/components/ui/pagination";
import { Icons } from "@/components/common/icons";

const StorePage = () => {
  const params = useParams();
  const [page, setPage] = useState(1);
  const [mounted, setMounted] = useState(false);
  const limit = 20;
  
  // Only use params after component is mounted
  const storeId = mounted ? (params?.id as string) : null;
  const { orders, total, isLoading, mutate } = useOrders(storeId || '', page, limit);
  const pageCount = total ? Math.ceil(total / limit) : 1;

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Store Orders</h1>
        <AddOrderModal
          trigger={
            <Button>
              <Icons.plus className="mr-2 h-4 w-4" />
              Create Order
            </Button>
          }
          onClose={() => mutate()} // Refresh orders when sheet closes
        />
      </div>

      <OrdersTable orders={orders || []} isLoading={isLoading} storeId={parseInt(params.id as string)} />
      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
    </div>
  )
}

export default StorePage