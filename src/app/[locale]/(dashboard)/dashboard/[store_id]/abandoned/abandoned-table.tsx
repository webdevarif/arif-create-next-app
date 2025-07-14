"use client";
import React, { useState } from 'react';
import { DataTable } from '@/components/common/data-table';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconSearch, IconEye, IconCheck, IconTrash } from '@tabler/icons-react';
import { AbandonedData } from '@/app/[locale]/types';
import { useAbandoned, useConvertAbandonedToOrder } from '@/app/[locale]/hooks/useAbandoned';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRouter } from 'next/navigation';
import { API_ROUTES } from '@/app/[locale]/lib/routes';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AbandonedCartOrderForm from './_components/abandoned-cart-order-form';

interface AbandonedTableProps {
  storeId: number;
}

const AbandonedTable: React.FC<AbandonedTableProps> = ({ storeId }) => {
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('created_at_desc');
  const [selectedRows, setSelectedRows] = useState<AbandonedData[]>([]);
  const [bulkAction, setBulkAction] = useState('');
  const [isBulkLoading, setIsBulkLoading] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [selectedAbandonedCart, setSelectedAbandonedCart] = useState<any>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const router = useRouter();

  const {
    abandoned,
    pagination,
    isLoading,
    mutate,
  } = useAbandoned(storeId, searchInput, true, currentPage, itemsPerPage, sortOption);

  const { convertToOrder, convertToOrderBulk } = useConvertAbandonedToOrder();

  const columns: ColumnDef<AbandonedData>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => row.original.name || 'N/A',
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: ({ row }) => row.original.phone,
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => row.original.email || 'N/A',
    },
    {
      accessorKey: 'cart_data',
      header: 'Cart',
      cell: ({ row }) => {
        let summary = 'N/A';
        try {
          const cart = JSON.parse(row.original.cart_data);
          if (Array.isArray(cart.items)) {
            summary = cart.items.map((item: any) => `${item.name} x${item.qty}`).join(', ');
          }
        } catch {}
        return <span className="truncate max-w-[180px] block" title={row.original.cart_data}>{summary}</span>;
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'completed' ? 'default' : 'secondary'}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: 'created_at',
      header: 'Created',
      cell: ({ row }) => new Date(row.original.created_at).toLocaleString(),
    },
  ];

  const rowActions: { label: string; onClick: (row: AbandonedData) => void; variant?: 'default' | 'destructive' }[] = [
    {
      label: 'View',
      onClick: (row: AbandonedData) => {
        // Show cart details in a modal or navigate to detail page
        let cartDetails = 'Cart Details:\n';
        try {
          const cart = JSON.parse(row.cart_data);
          if (Array.isArray(cart.items)) {
            cart.items.forEach((item: any, index: number) => {
              cartDetails += `${index + 1}. ${item.name} - Quantity: ${item.qty}`;
              if (item.price) cartDetails += ` - Price: $${item.price}`;
              cartDetails += '\n';
            });
          }
          if (cart.total) cartDetails += `\nTotal: $${cart.total}`;
        } catch {
          cartDetails += 'Unable to parse cart data';
        }
        
        // For now, show in alert. In a real app, you'd use a modal
        alert(cartDetails);
      },
      variant: 'default',
    },
    {
      label: 'Confirm/Place Order',
      onClick: async (row: AbandonedData) => {
        toast.loading('Checking order requirements...');
        try {
          const data = await convertToOrder(storeId, row.id);
          
          if (data.success) {
            toast.success('Order placed successfully.');
            mutate();
          } else if (data.missingFields) {
            // Show form to collect missing data (single)
            setSelectedAbandonedCart(row);
            setShowOrderForm(true);
            toast.dismiss();
          } else if (data.cartsWithMissingFields) {
            // Show form for bulk (already handled)
            setSelectedAbandonedCart(data.cartsWithMissingFields[0].abandoned);
            setShowOrderForm(true);
            toast.error('Some abandoned carts are missing required fields. Please complete them one by one.');
          } else {
            toast.error(data.error || 'Order placement failed.');
          }
        } catch (e) {
          toast.error('Order placement failed.');
        }
      },
      variant: 'default',
    },
    {
      label: 'Remove',
      onClick: async (row: AbandonedData) => {
        toast.loading('Removing abandoned cart...');
        try {
          const res = await fetch(API_ROUTES.ABANDONED_CART.BULK_ACTIONS(storeId), {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: [row.id] }),
          });
          const data = await res.json();
          if (res.ok) {
            toast.success('Abandoned cart removed successfully.');
            mutate();
          } else {
            toast.error(data.error || 'Failed to remove abandoned cart.');
          }
        } catch (e) {
          toast.error('Failed to remove abandoned cart.');
        }
      },
      variant: 'destructive',
    },
  ];

  // Handle order form submission
  const handleOrderFormSubmit = async (formData: any) => {
    setIsPlacingOrder(true);
    try {
      // Update the abandoned cart with the new data
      const updatedCartData = {
        ...JSON.parse(selectedAbandonedCart.cart_data),
        address: formData.address,
        district: formData.district,
        items: formData.item_description.split(',').map((item: string) => {
          const [name, qty] = item.trim().split('x');
          return { name: name.trim(), qty: parseInt(qty) || 1 };
        }),
        total: formData.total_amount
      };

      // Update abandoned cart
      const updateRes = await fetch(API_ROUTES.ABANDONED_CART.BULK_ACTIONS(storeId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{
            phone: formData.phone,
            name: formData.name,
            email: formData.email,
            cart_data: JSON.stringify(updatedCartData),
            status: 'pending'
          }]
        }),
      });

      if (!updateRes.ok) {
        throw new Error('Failed to update abandoned cart');
      }

      // Now convert to order
      const convertData = await convertToOrder(storeId, selectedAbandonedCart.id);
      
      if (convertData.success) {
        toast.success('Order placed successfully.');
        setShowOrderForm(false);
        setSelectedAbandonedCart(null);
        mutate();
      } else if (convertData.missingFields) {
        // If there are still missing fields, show them in the form
        toast.error('Please complete all required fields.');
      } else {
        throw new Error(convertData.error || 'Failed to place order');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to place order');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Bulk action handler
  const handleBulkApply = async () => {
    if (!bulkAction || selectedRows.length === 0) return;
    setIsBulkLoading(true);
    if (bulkAction === 'remove') {
      try {
        const ids = selectedRows.map(row => row.id).filter(Boolean);
        const res = await fetch(API_ROUTES.ABANDONED_CART.BULK_ACTIONS(storeId), {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        });
        const data = await res.json();
        if (res.ok) {
          toast.success(`Removed ${ids.length} abandoned cart(s).`);
          mutate();
        } else {
          toast.error(data.error || 'Bulk remove failed.');
        }
      } catch (e) {
        toast.error('Bulk remove failed.');
      }
    } else if (bulkAction === 'confirm') {
      try {
        const abandonedIds = selectedRows.map(row => row.id).filter(Boolean);
        const data = await convertToOrderBulk(storeId, abandonedIds);
        
        if (data.success) {
          const { summary } = data;
          if (summary.failed > 0) {
            toast.success(`Placed ${summary.successful} order(s) successfully. ${summary.failed} failed.`);
          } else {
            toast.success(`Placed ${summary.successful} order(s) successfully.`);
          }
          mutate();
        } else if (data.cartsWithMissingFields && data.cartsWithMissingFields.length > 0) {
          // For bulk actions, show the first cart with missing fields
          const firstCartWithMissingFields = data.cartsWithMissingFields[0];
          setSelectedAbandonedCart(firstCartWithMissingFields.abandoned);
          setShowOrderForm(true);
          toast.error('Some abandoned carts are missing required fields. Please complete them one by one.');
        } else {
          toast.error(data.error || 'Bulk order placement failed.');
        }
      } catch (e) {
        toast.error('Bulk order placement failed.');
      }
    }
    setIsBulkLoading(false);
    setBulkAction('');
  };

  // Bulk actions UI (leftContent)
  const leftContent = (
    <div className="flex items-center gap-2 flex-wrap">
      <Select value={bulkAction} onValueChange={setBulkAction}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Bulk actions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="remove">Remove</SelectItem>
          <SelectItem value="confirm">Confirm/Place Order</SelectItem>
        </SelectContent>
      </Select>
      <Button onClick={handleBulkApply} disabled={!bulkAction || selectedRows.length === 0 || isBulkLoading}>
        {isBulkLoading ? 'Processing...' : 'Apply'}
      </Button>
    </div>
  );

  return (
    <>
      <DataTable
        data={abandoned}
        columns={columns}
        isLoading={isLoading}
        headerConfig={{
          leftContent: leftContent,
          rightContent: (table: Table<AbandonedData>) => (
            <div className="relative w-full sm:w-auto">
              <IconSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                className="h-9 pl-10 h-11 rounded-lg outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
          ),
        }}
        tableConfig={{
          enableRowSelection: true,
          enablePagination: true,
          pageSize: itemsPerPage,
          pageSizeOptions: [5, 10, 20, 50],
          showRowCount: true,
          enableSorting: true,
          enableColumnFilters: true,
          total: pagination.total,
          totalPages: pagination.total_pages,
        }}
        rowActions={{
          enableActions: true,
          actions: rowActions,
        }}
        onRowSelectionChange={setSelectedRows}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        onPageSizeChange={setItemsPerPage}
      />

      {/* Order Form Modal */}
      <Dialog open={showOrderForm} onOpenChange={setShowOrderForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Complete Order Information</DialogTitle>
          </DialogHeader>
          {selectedAbandonedCart && (
            <AbandonedCartOrderForm
              abandonedCart={selectedAbandonedCart}
              store={{ id: storeId }}
              onSubmit={handleOrderFormSubmit}
              onCancel={() => {
                setShowOrderForm(false);
                setSelectedAbandonedCart(null);
              }}
              isLoading={isPlacingOrder}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AbandonedTable; 