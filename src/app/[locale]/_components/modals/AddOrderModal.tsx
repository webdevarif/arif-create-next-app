"use client"

import { useState, useEffect } from "react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { CreateOrderForm } from "@/app/[locale]/_components/forms/orderForms/CreateOrderForm"

interface AddOrderModalProps {
  isOpen?: boolean
  onClose?: () => void
  trigger?: React.ReactNode
}

export function AddOrderModal({ isOpen, onClose, trigger }: AddOrderModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return trigger ? <div>{trigger}</div> : null;
  }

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