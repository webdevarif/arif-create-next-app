"use client"

import { Button } from "@/components/ui/button"
import { IconCirclePlusFilled } from "@tabler/icons-react"
import { CreateOrderSheet } from "../../../components/create-order-sheet";
import { useParams } from "next/navigation";


const StorePage = () => {
  const params = useParams()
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
        />
      </div>

    </div>
  )
}

export default StorePage