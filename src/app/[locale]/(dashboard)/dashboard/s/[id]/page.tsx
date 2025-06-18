"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button"
import { IconCirclePlusFilled } from "@tabler/icons-react"
import { CreateOrderSheet } from "../../../components/create-order-sheet";
import { useParams } from "next/navigation";
import { useOrders } from "@/hooks/use-orders";
import { OrdersTable } from "../../../components/orders-table";
import { Pagination } from "@/components/ui/pagination";

const StorePage = () => {
  const params = useParams();
  const [page, setPage] = useState(1);
  const limit = 20;
  const { orders, total, isLoading, mutate } = useOrders(params?.id as string, page, limit);
  const pageCount = total ? Math.ceil(total / limit) : 1;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Store Orders</h1>
        <CreateOrderSheet
          trigger={
            <Button>
              <IconCirclePlusFilled className="mr-2 h-4 w-4" />
              Create Order
            </Button>
          }
          onClose={() => mutate()} // Refresh orders when sheet closes
        />
      </div>

      <OrdersTable orders={orders || []} isLoading={isLoading} />
      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
    </div>
  )
}

export default StorePage