"use client"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { IconCirclePlusFilled } from "@tabler/icons-react"
import { CreateOrderForm } from "./create-order-form"

interface CreateOrderSheetProps {
  isOpen?: boolean
  onClose?: () => void
  trigger?: React.ReactNode
}

export function CreateOrderSheet({ isOpen, onClose, trigger }: CreateOrderSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent className="sm:max-w-[540px]">
        <SheetHeader>
          <SheetTitle>Create New Order</SheetTitle>
          <SheetDescription>
            Fill in the order details below to create a new order.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 overflow-y-auto max-h-[calc(100vh-130px)]">
          <CreateOrderForm onSuccess={onClose} />
        </div>
      </SheetContent>
    </Sheet>
  )
} 