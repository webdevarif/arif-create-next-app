// src/app/[locale]/(dashboard)/dashboard/s/[id]/customers/page.tsx
"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button"
import { AddCustomerModal } from "@/app/[locale]/_components/modals/AddCustomerModal";
import { useParams } from "next/navigation";
import { useLocalCustomers } from "@/hooks/useCustomer";
import { CustomersTable } from "@/app/[locale]/(dashboard)/components/customers-table";
import { Pagination } from "@/components/ui/pagination";
import { Icons } from "@/lib/icons";
import Loading from "@/app/[locale]/_components/common/loading";
import Error from "@/app/[locale]/_components/common/error";
import EmptyState from "@/app/[locale]/_components/common/empty-state";

const CustomersPage = () => {
  const params = useParams();
  const [page, setPage] = useState(1);
  const [mounted, setMounted] = useState(false);
  const limit = 20;
  
  // Only use params after component is mounted
  const storeId = mounted ? (params?.id ? parseInt(params.id as string) : null) : null;
  const { customers, total, isLoading, error, mutate } = useLocalCustomers(storeId);
  const pageCount = total ? Math.ceil(total / limit) : 1;

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="p-6">
        <Loading 
          title="Loading customers..."
          message="Please wait while we fetch your customer data"
          variant="primary"
          size="lg"
        />
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="p-6">
        <Error 
          title="Failed to load customers"
          message={error.message || "An error occurred while loading customers. Please try again."}
          variant="danger"
          showRetry={true}
          onRetry={() => mutate()}
        />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Store Customers</h1>
        <AddCustomerModal
          trigger={
            <Button>
              <Icons.plus className="mr-2 h-4 w-4" />
              Create Customer
            </Button>
          }
          onClose={() => mutate()} // Refresh customers when modal closes
        />
      </div>

      {isLoading ? (
        <Loading 
          title="Loading customers..."
          message="Please wait while we fetch your customer data"
          variant="primary"
          showCard={false}
        />
      ) : customers && customers.length > 0 ? (
        <>
          <CustomersTable customers={customers} isLoading={isLoading} storeId={storeId || undefined} />
          <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </>
      ) : (
        <EmptyState 
          type="customers"
          title="No customers found"
          description="Start by adding your first customer to manage their information and track their orders."
          showAction={true}
          actionText="Create Customer"
          onAction={() => {
            // This will be handled by the AddCustomerModal trigger
            const createButton = document.querySelector('[data-testid="create-customer-button"]') as HTMLButtonElement;
            if (createButton) {
              createButton.click();
            }
          }}
        />
      )}
    </div>
  )
}

export default CustomersPage;