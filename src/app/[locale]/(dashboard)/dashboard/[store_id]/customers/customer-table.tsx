"use client";
import { DataTable } from '@/components/common/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { Icons } from '@/components/common/icons';
import { toast } from 'sonner';
import { CustomerData } from '@/types/customerTypes'
import React, { useEffect, useState } from 'react'
import { useCustomers, useCustomer  } from '@/hooks/useCustomer';
import { useRouter, useSearchParams } from 'next/navigation';
import CourierRiskBadge from '@/app/[locale]/_components/common/CourierRiskBadge';
import { Portal } from '@radix-ui/react-portal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { IconEye } from '@tabler/icons-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface CustomersTableProps {
  storeId: number;
  onCustomerAdded?: boolean;
}

const CustomersTable = ({ storeId, onCustomerAdded }: CustomersTableProps) => { 
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialize state from URL or defaults
  const initialPage = Number(searchParams.get('page')) || 1;
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('date_desc');

  // Use the SWR hook for client-side data fetching with pagination
  const { 
    customers, 
    pagination,
    filters,
    total_customers,
    isLoading, 
    error, 
    searchQuery, 
    setSearchQuery,
    currentPage: hookCurrentPage,
    setCurrentPage: setHookCurrentPage,
    itemsPerPage: hookItemsPerPage,
    setItemsPerPage: setHookItemsPerPage,
    sortOption: hookSortOption,
    setSortOption: setHookSortOption,
    mutate,
    mutateAll
  } = useCustomers(storeId, '', true, currentPage, itemsPerPage, sortOption); // Pass current state values

  // Use the customer mutations
  const { deleteCustomer, isDeleting, bulkDeleteCustomers } = useCustomer(storeId);

  // Refresh data when a customer is added
  useEffect(() => {
    // console.log('[CustomersTable] onCustomerAdded changed:', onCustomerAdded);
    if (onCustomerAdded) {
      // console.log('[CustomersTable] Calling mutateAll to refresh data');
      mutateAll();
    }
  }, [onCustomerAdded, mutateAll]);

  // Local state for search input
  const [searchInput, setSearchInput] = useState('');

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300); // 300ms debounce

    return () => clearTimeout(handler);
  }, [searchInput, setSearchQuery]);

  // When changing page size, reset to first page and update URL
  const handlePageSizeChange = (size: number) => {
    console.log('[CustomersTable] handlePageSizeChange called with size:', size);
    setHookItemsPerPage(size);
    setHookCurrentPage(1);
    router.replace(`?page=1`);
  };

  // On page change, update state and URL, but prevent navigation to non-existent pages
  const handlePageChange = (page: number) => {
    console.log('[CustomersTable] handlePageChange called with page:', page);
    if (page < 1 || (pagination.total_pages && page > pagination.total_pages)) {
      console.log('[CustomersTable] Page change blocked - invalid page');
      return;
    }
    setHookCurrentPage(page);
    router.replace(`?page=${page}`);
  };

  // On mount, sync state with URL
  useEffect(() => {
    const pageFromUrl = Number(searchParams.get('page')) || 1;
    if (pageFromUrl !== hookCurrentPage) {
      setHookCurrentPage(pageFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Handle redirect from API
  useEffect(() => {
    if (pagination.current_page && pagination.current_page !== hookCurrentPage) {
      console.log('[CustomersTable] Updating current page from', hookCurrentPage, 'to', pagination.current_page);
      setHookCurrentPage(pagination.current_page);
      // Update URL to reflect the redirected page
      router.replace(`?page=${pagination.current_page}`);
    }
  }, [pagination.current_page, hookCurrentPage, setHookCurrentPage, router]);

  // Function to copy phone to clipboard
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // CLIPBOARD_COPY_SUCCESS
      toast.success('Phone number copied to clipboard');
    } catch (err) {
      // CLIPBOARD_COPY_FAILED
      toast.error('Failed to copy phone number');
    }
  };

  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState('');
  const [selectedRows, setSelectedRows] = useState<CustomerData[]>([]);

  const handleBulkApply = async () => {
    if (!bulkAction || selectedRows.length === 0) return;
    if (bulkAction === 'delete') {
      try {
        const ids = selectedRows.map(row => row.id).filter((id): id is number => id !== undefined);
        const result = await bulkDeleteCustomers(ids);
        if (result.success) {
          toast.success(`Deleted ${result.deletedCount} customers successfully.`);
          setBulkAction('');
          mutateAll();
        } else {
          toast.error(result.error || 'Bulk delete failed.');
        }
      } catch (error) {
        toast.error('Bulk delete failed.');
      }
    } else if (bulkAction === 'export') {
      toast.info(`Exporting ${selectedRows.length} customers (not implemented)`);
      // Implement actual export logic here if needed
    } else {
      toast.info(`Bulk action '${bulkAction}' on ${selectedRows.length} customers (not implemented)`);
    }
  };

  // Define columns for the customers table
  const columns: ColumnDef<CustomerData>[] = [
    {
      accessorKey: "first_name",
      header: "Customer Name",
      cell: ({ row }) => {
        const customer = row.original;
        const fullName = `${customer.first_name} ${customer.last_name || ''}`.trim();
        return (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between w-full">
              <div>
                <Button variant="link" className="text-foreground w-fit px-0 text-left h-auto p-0">
                  {fullName || 'Unnamed Customer'}
                </Button>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Icons.mail className="h-3 w-3" />
                  <span className="truncate max-w-40">{customer.email || 'No email'}</span>
                </div>
              </div>
              <button
                className="p-2"
                onClick={() => { setSelectedCustomer(row.original); setModalOpen(true); }}
                aria-label="View details"
              >
                <IconEye className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            {/* On mobile, show phone & risk badge below customer info */}
            <div className="block lg:hidden mt-1">
              <div className="flex items-center gap-2">
                <Icons.phone className="h-4 w-4 text-muted-foreground" />
                <div className="flex flex-col gap-1">
                  <CourierRiskBadge customer={row.original} copyToClipboard={copyToClipboard} />
                </div>
              </div>
            </div>
          </div>
        )
      },
      enableHiding: false,
      meta: { className: "" }, // always visible
    },
    {
      accessorKey: "phone",
      header: "Phone & Risk",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Icons.phone className="h-4 w-4 text-muted-foreground" />
          <div className="flex flex-col gap-1">
            <CourierRiskBadge customer={row.original} copyToClipboard={copyToClipboard} />
          </div>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "order_count",
      header: "Orders",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-muted-foreground px-1.5">
            {row.original.order_count || 0} orders
          </Badge>
          {row.original.total_spent && (
            <Badge variant="secondary" className="px-1.5">
              ৳{parseFloat(row.original.total_spent).toFixed(2)}
            </Badge>
          )}
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // only show on lg and up
    },
    {
      accessorKey: "billing_address",
      header: "Address",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Icons.mapPin className="h-4 w-4 text-muted-foreground" />
          <div className="flex flex-col gap-1">
            <span className="text-sm truncate max-w-40">{row.original.billing_address || 'No address'}</span>
            <span className="text-xs text-muted-foreground">{row.original.billing_state || 'No state'}</span>
          </div>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "date_created",
      header: "Created",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Icons.calendar className="h-3 w-3" />
          {row.original.date_created ? new Date(row.original.date_created).toLocaleDateString() : 'N/A'}
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
  ];

  const handleRowClick = (row: CustomerData) => {
    console.log('Row clicked:', row);
    // You can navigate to customer details page if needed
    // router.push(`/customers/${row.id}`);
  };

  // Custom header content
  const leftContent = (
    <div className="flex items-center gap-2 flex-wrap">
      <Select value={bulkAction} onValueChange={setBulkAction}>
        <SelectTrigger className="w-32">
          <SelectValue placeholder="Bulk actions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="delete">Delete</SelectItem>
          <SelectItem value="export">Export</SelectItem>
          {/* Add more actions as needed */}
        </SelectContent>
      </Select>
      <Button onClick={handleBulkApply} disabled={!bulkAction || selectedRows.length === 0}>
        Apply
      </Button>
      {/* Sort dropdown should always be here */}
      <Select value={sortOption} onValueChange={setSortOption}>
        <SelectTrigger className="w-auto">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="date_desc">Default (Newest first)</SelectItem>
          <SelectItem value="name_asc">Name A-Z</SelectItem>
          <SelectItem value="name_desc">Name Z-A</SelectItem>
          <SelectItem value="date_asc">Date Oldest first</SelectItem>
          <SelectItem value="orders_asc">Orders Low to High</SelectItem>
          <SelectItem value="orders_desc">Orders High to Low</SelectItem>
          <SelectItem value="spent_asc">Spent Low to High</SelectItem>
          <SelectItem value="spent_desc">Spent High to Low</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  const rightContent = (table: Table<CustomerData>) => (
    <div className="relative">
      <Icons.search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search customers..."
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        className="h-9 pl-9"
      />
    </div>
  );

  return (
    <>
      <DataTable 
        data={customers || []}
        columns={columns}
        isLoading={isLoading}
        headerConfig={{
          leftContent: leftContent,
          rightContent: rightContent,
        }}
        tableConfig={{
          enableRowSelection: true,
          enableDragAndDrop: true,
          enablePagination: true,
          pageSize: hookItemsPerPage,
          pageSizeOptions: [5, 10, 20, 50],
          showRowCount: true,
          enableSorting: true,
          enableColumnFilters: true,
          total: pagination.total,
          totalPages: pagination.total_pages,
        }}
        rowActions={{
          enableActions: true,
          actions: [
            {
              label: "Edit",
              onClick: (row) => {
                toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                  loading: `Editing ${row.first_name || 'customer'}`,
                  success: "Customer updated successfully",
                  error: "Failed to update customer",
                });
              },
            },
            {
              label: "View Orders",
              onClick: (row) => {
                toast.info(`Viewing orders for ${row.first_name || 'customer'}`);
              },
            },
            {
              label: "Send Message",
              onClick: (row) => {
                toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
                  loading: `Sending message to ${row.first_name || 'customer'}`,
                  success: "Message sent successfully",
                  error: "Failed to send message",
                });
              },
            },
            {
              label: "Delete",
              onClick: async (row) => {
                if (!row.id || !row.phone) {
                  toast.error("Cannot delete customer: ID or phone not found");
                  return;
                }
                try {
                  await deleteCustomer({ customerId: row.id, phone: row.phone });
                  toast.success("Customer deleted successfully");
                  mutateAll();
                } catch (error) {
                  toast.error("Failed to delete customer");
                }
              },
              variant: "destructive",
            },
          ],
        }}
        onRowSelectionChange={React.useCallback((selectedRows: CustomerData[]) => {
          setSelectedRows(selectedRows);
        }, [])}
        onRowClick={handleRowClick}
        currentPage={hookCurrentPage}
        itemsPerPage={hookItemsPerPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
            <DialogDescription>
              {selectedCustomer && (
                <div className="space-y-2 mt-2 text-sm">
                  <div><span className="font-semibold">Name:</span> {selectedCustomer.first_name} {selectedCustomer.last_name}</div>
                  <div><span className="font-semibold">Email:</span> {selectedCustomer.email || 'N/A'}</div>
                  <div><span className="font-semibold">Phone:</span> {selectedCustomer.phone}</div>
                  <div><span className="font-semibold">Address:</span> {selectedCustomer.billing_address || 'N/A'}</div>
                  <div><span className="font-semibold">State:</span> {selectedCustomer.billing_state || 'N/A'}</div>
                  <div><span className="font-semibold">Orders:</span> {selectedCustomer.order_count || 0}</div>
                  <div><span className="font-semibold">Total Spent:</span> {selectedCustomer.total_spent || 0}</div>
                  <div><span className="font-semibold">Created:</span> {selectedCustomer.date_created ? new Date(selectedCustomer.date_created).toLocaleDateString() : 'N/A'}</div>
                  {/* Add more fields as needed */}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default CustomersTable