"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import AddOrderForm from "@/app/[locale]/_components/forms/orderForms/add-order-form"
import { useStoreById } from "@/app/[locale]/hooks/useStore"

interface AddOrderModalProps {
  isOpen?: boolean
  onClose?: () => void
  trigger?: React.ReactNode
}

export function AddOrderModal({ isOpen, onClose, trigger }: AddOrderModalProps) {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  
  // Extract store ID from URL pattern /dashboard/[store_id]
  const storeIdMatch = pathname.match(/\/dashboard\/(\d+)/);
  const storeId = storeIdMatch ? parseInt(storeIdMatch[1], 10) : null;
  
  // Fetch store data using the hook
  const { store, isLoadingStore } = useStoreById(storeId);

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
          {isLoadingStore ? (
            <div className="flex justify-center items-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <AddOrderForm store={store || null} onSuccess={onClose} />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
} 