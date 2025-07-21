'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { DataTable } from '@/components/common/data-table';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icons } from '@/components/icons';
import { useAbandonedCart } from '@/app/[locale]/hooks/useAbandonedCart';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/app/[locale]/lib/utils';

interface AbandonedTableCleanProps {
  storeId: number;
}

const AbandonedTableClean: React.FC<AbandonedTableCleanProps> = ({ storeId }) => {
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('created_at_desc');
  const [bulkAction, setBulkAction] = useState('');
  const [showCartDetails, setShowCartDetails] = useState(false);
  const [selectedCart, setSelectedCart] = useState<any>(null);

  const {
    data: abandonedCarts,
    pagination,
    loading,
    error,
    convertingToOrder,
    bulkActionLoading,
    selectedItems,
    refresh,
    convertToOrder,
    bulkRemove,
    bulkConvert,
    selectItem,
    deselectItem,
    selectAll,
    clearSelection,
  } = useAbandonedCart(storeId, searchInput, currentPage, itemsPerPage, sortOption);

  // Memoized columns to prevent re-renders
  const columns: ColumnDef<any>[] = useMemo(() => [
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
        return (
          <span 
            className="truncate max-w-[180px] block cursor-pointer hover:text-blue-600" 
            title={row.original.cart_data}
            onClick={() => {
              setSelectedCart(row.original);
              setShowCartDetails(true);
            }}
          >
            {summary}
          </span>
        );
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
  ], []);

  // Memoized row actions to prevent re-renders
  const rowActions = useMemo(() => [
    {
      label: 'View Details',
      onClick: useCallback((row: any) => {
        setSelectedCart(row);
        setShowCartDetails(true);
      }, []),
      variant: 'default' as const,
    },
    {
      label: 'Convert to Order',
      onClick: useCallback(async (row: any) => {
        try {
          toast.loading('Converting to order...');
          const result = await convertToOrder(row.id);
          
          if (result.success) {
            toast.success('Order placed successfully!');
          } else if (result.missingFields) {
            toast.error('Missing required fields. Please complete the order manually.');
          } else {
            toast.error(result.error || 'Failed to convert to order');
          }
        } catch (error) {
          toast.error('Failed to convert to order');
        }
      }, [convertToOrder]),
      variant: 'default' as const,
    },
    {
      label: 'Remove',
      onClick: useCallback(async (row: any) => {
        try {
          toast.loading('Removing abandoned cart...');
          await bulkRemove([row.id]);
          toast.success('Abandoned cart removed successfully!');
        } catch (error) {
          toast.error('Failed to remove abandoned cart');
        }
      }, [bulkRemove]),
      variant: 'destructive' as const,
    },
  ], [convertToOrder, bulkRemove]);

  // Handle bulk actions
  const handleBulkApply = useCallback(async () => {
    if (!bulkAction || selectedItems.length === 0) return;

    try {
      if (bulkAction === 'remove') {
        toast.loading(`Removing ${selectedItems.length} abandoned cart(s)...`);
        await bulkRemove(selectedItems);
        toast.success(`Removed ${selectedItems.length} abandoned cart(s) successfully!`);
      } else if (bulkAction === 'convert') {
        toast.loading(`Converting ${selectedItems.length} abandoned cart(s) to orders...`);
        const result = await bulkConvert(selectedItems);
        
        if (result.data.success) {
          const { summary } = result.data;
          if (summary.failed > 0) {
            toast.success(`Converted ${summary.successful} cart(s) to orders. ${summary.failed} failed.`);
          } else {
            toast.success(`Converted ${summary.successful} cart(s) to orders successfully!`);
          }
        } else {
          toast.error(result.data.error || 'Bulk conversion failed');
        }
      }
    } catch (error) {
      toast.error(`Failed to ${bulkAction} abandoned carts`);
    }
    
    setBulkAction('');
    clearSelection();
  }, [bulkAction, selectedItems, bulkRemove, bulkConvert, clearSelection]);

  // Memoized bulk actions UI
  const leftContent = useMemo(() => (
    <div className="flex items-center gap-2 flex-wrap">
      <Select value={bulkAction} onValueChange={setBulkAction}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Bulk actions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="remove">Remove</SelectItem>
          <SelectItem value="convert">Convert to Orders</SelectItem>
        </SelectContent>
      </Select>
      <Button 
        onClick={handleBulkApply} 
        disabled={!bulkAction || selectedItems.length === 0 || bulkActionLoading}
      >
        {bulkActionLoading ? (
          <>
            <Icons.loader className="h-4 w-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          'Apply'
        )}
      </Button>
      {selectedItems.length > 0 && (
        <span className="text-sm text-muted-foreground">
          {selectedItems.length} selected
        </span>
      )}
    </div>
  ), [bulkAction, selectedItems.length, bulkActionLoading, handleBulkApply]);

  // Memoized cart details modal
  const renderCartDetails = useCallback(() => {
    if (!selectedCart) return null;

    let cartDetails = null;
    try {
      const cart = JSON.parse(selectedCart.cart_data);
      cartDetails = cart;
    } catch {
      cartDetails = { items: [], total: 0 };
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold">Customer Information</h4>
            <p><strong>Name:</strong> {selectedCart.name || 'N/A'}</p>
            <p><strong>Phone:</strong> {selectedCart.phone}</p>
            <p><strong>Email:</strong> {selectedCart.email || 'N/A'}</p>
            <p><strong>Status:</strong> {selectedCart.status}</p>
            <p><strong>Created:</strong> {new Date(selectedCart.created_at).toLocaleString()}</p>
          </div>
          <div>
            <h4 className="font-semibold">Cart Summary</h4>
            <p><strong>Total Items:</strong> {cartDetails.items?.length || 0}</p>
            <p><strong>Total Amount:</strong> ৳{cartDetails.total || 0}</p>
          </div>
        </div>
        
        {cartDetails.items && cartDetails.items.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Cart Items</h4>
            <div className="space-y-2">
              {cartDetails.items.map((item: any, index: number) => (
                <div key={index} className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{item.name}</span>
                  <span className="text-sm text-muted-foreground">
                    Qty: {item.qty} {item.price && `• ৳${item.price}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }, [selectedCart]);

  // Memoized search input handler
  const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value);
  }, []);

  // Memoized row selection handler
  const handleRowSelectionChange = useCallback((selectedRows: any[]) => {
    const selectedIds = selectedRows.map((row: any) => row.id);
    if (selectedIds.length === 0) {
      clearSelection();
    } else {
      // This would need to be implemented in the DataTable component
      // For now, we'll handle selection manually
    }
  }, [clearSelection]);

  // Render error state if there's an error
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Icons.alert className="h-5 w-5" />
            Error Loading Abandoned Carts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={refresh} variant="outline">
            <Icons.loader className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Main component render
  return (
    <>
      <DataTable
        data={abandonedCarts}
        columns={columns}
        isLoading={loading}
        headerConfig={{
          leftContent: leftContent,
          rightContent: (table: Table<any>) => (
            <div className="relative w-full sm:w-auto">
              <Icons.search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search abandoned carts..."
                value={searchInput}
                onChange={handleSearchChange}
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
        onRowSelectionChange={handleRowSelectionChange}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        onPageSizeChange={setItemsPerPage}
      />

      {/* Cart Details Modal */}
      <Dialog open={showCartDetails} onOpenChange={setShowCartDetails}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Abandoned Cart Details</DialogTitle>
          </DialogHeader>
          {renderCartDetails()}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AbandonedTableClean; 