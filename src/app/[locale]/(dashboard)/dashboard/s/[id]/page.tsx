"use client"

import { Button } from "@/components/ui/button"
import { IconCirclePlusFilled } from "@tabler/icons-react"
import { CreateOrderSheet } from "../../../components/create-order-sheet";
import { useParams } from "next/navigation";
import { useOrders } from "@/hooks/use-orders";
import { OrdersTable } from "../../../components/orders-table";

const StorePage = () => {
  const params = useParams()
  const { orders, isLoading, mutate } = useOrders(params?.id as string)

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
    </div>
  )
}

export default StorePage