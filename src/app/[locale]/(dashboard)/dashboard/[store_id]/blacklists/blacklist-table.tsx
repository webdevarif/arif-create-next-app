"use client";
import React, { useState, useCallback, useEffect } from 'react';
import { DataTable } from '@/components/common/data-table';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconSearch, IconEdit, IconTrash, IconEye, IconPhone, IconCalendar, IconAlertTriangle } from '@tabler/icons-react';
import { BlacklistData } from '@/app/[locale]/types';
import { useRouter, useSearchParams } from 'next/navigation';
import { useBlacklists, useBlacklist } from '@/app/[locale]/hooks/useBlacklist';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface BlacklistTableProps {
  storeId: number;
  onBlacklistAdded?: boolean;
}

const BlacklistTable = ({ storeId, onBlacklistAdded }: BlacklistTableProps) => { 
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialize state from URL or defaults
  const initialPage = Number(searchParams.get('page')) || 1;
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('date_desc');

  // Use the SWR hook for client-side data fetching with pagination
  const { 
    blacklists, 
    pagination,
    filters,
    total_blacklists,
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
  } = useBlacklists(storeId, '', true, currentPage, itemsPerPage, sortOption); // Pass current state values

  // Use the blacklist mutations
  const { removeFromBlacklist, isRemoving, bulkRemoveFromBlacklist } = useBlacklist(storeId);

  // Refresh data when a blacklist entry is added
  useEffect(() => {
    if (onBlacklistAdded) {
      mutateAll();
    }
  }, [onBlacklistAdded, mutateAll]);

  // Local state for search input
  const [searchInput, setSearchInput] = useState('');

  // Add missing state declarations
  const [selectedBlacklist, setSelectedBlacklist] = useState<BlacklistData | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState('');
  const [selectedRows, setSelectedRows] = useState<BlacklistData[]>([]);

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300); // 300ms debounce

    return () => clearTimeout(handler);
  }, [searchInput, setSearchQuery]);

  // When changing page size, reset to first page and update URL
  const handlePageSizeChange = (size: number) => {
    console.log('[BlacklistTable] handlePageSizeChange called with size:', size);
    setHookItemsPerPage(size);
    setHookCurrentPage(1);
    router.replace(`?page=1`);
  };

  // On page change, update state and URL, but prevent navigation to non-existent pages
  const handlePageChange = (page: number) => {
    console.log('[BlacklistTable] handlePageChange called with page:', page);
    if (page < 1 || (pagination.total_pages && page > pagination.total_pages)) {
      console.log('[BlacklistTable] Page change blocked - invalid page');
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
      console.log('[BlacklistTable] Updating current page from', hookCurrentPage, 'to', pagination.current_page);
      setHookCurrentPage(pagination.current_page);
      // Update URL to reflect the redirected page
      router.replace(`?page=${pagination.current_page}`);
    }
  }, [pagination.current_page, hookCurrentPage, setHookCurrentPage, router]);

  const openDialer = (phoneNumber: string) => {
    // Create a tel: link to open the dialer
    const telLink = `tel:${phoneNumber}`;
    window.open(telLink, '_self');
  };

  const handleBulkApply = async () => {
    if (!bulkAction || selectedRows.length === 0) return;
    if (bulkAction === 'delete') {
      try {
        const ids = selectedRows.map(row => row.id).filter((id): id is number => id !== undefined);
        const result = await bulkRemoveFromBlacklist(ids);
        if (result.success) {
          toast.success(`Removed ${result.deletedCount} entries from blacklist successfully.`);
          setBulkAction('');
          mutateAll();
        } else {
          toast.error(result.error || 'Bulk remove failed.');
        }
      } catch (error) {
        toast.error('Bulk remove failed.');
      }
    } else if (bulkAction === 'export') {
      toast.info(`Exporting ${selectedRows.length} blacklist entries (not implemented)`);
      // Implement actual export logic here if needed
    } else {
      toast.info(`Bulk action '${bulkAction}' on ${selectedRows.length} entries (not implemented)`);
    }
  };

  // Define columns for the blacklist table
  const columns: ColumnDef<BlacklistData>[] = [
    {
      accessorKey: "name",
      header: "Name & Phone",
      cell: ({ row }) => {
        const blacklist = row.original;
        return (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between w-full">
              <div>
                <Button variant="link" className="text-foreground w-fit px-0 text-left h-auto p-0">
                  {blacklist.name || 'Unnamed Entry'}
                </Button>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <IconPhone className="h-3 w-3" />
                  <span className="truncate max-w-40">{blacklist.phone}</span>
                </div>
              </div>
              <button
                className="p-2"
                onClick={() => { setSelectedBlacklist(row.original); setModalOpen(true); }}
                aria-label="View details"
              >
                <IconEye className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>
        )
      },
      enableHiding: false,
      meta: { className: "" },
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <IconPhone className="h-4 w-4 text-muted-foreground cursor-pointer" onClick={() => openDialer(row.original.phone)} />
          <span className="text-sm">{row.original.phone}</span>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "reason",
      header: "Reason",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <IconAlertTriangle className="h-4 w-4 text-red-500" />
          <span className="text-sm truncate max-w-40">{row.original.reason || 'No reason provided'}</span>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // only show on lg and up
    },
    {
      accessorKey: "notes",
      header: "Notes",
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <span className="text-sm truncate max-w-40">{row.original.notes || 'No notes'}</span>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "created_at",
      header: "Added",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <IconCalendar className="h-3 w-3" />
          {row.original.created_at ? new Date(row.original.created_at).toLocaleDateString() : 'N/A'}
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
  ];

  const handleRowClick = (row: BlacklistData) => {
    console.log('Row clicked:', row);
    // You can navigate to blacklist details page if needed
    // router.push(`/blacklist/${row.id}`);
  };

  // Custom header content
  const leftContent = (
    <div className="flex items-center gap-2 flex-wrap">
      <Select value={bulkAction} onValueChange={setBulkAction}>
        <SelectTrigger className="w-32">
          <SelectValue placeholder="Bulk actions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="delete">Remove</SelectItem>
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
          <SelectItem value="phone_asc">Phone A-Z</SelectItem>
          <SelectItem value="phone_desc">Phone Z-A</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  const rightContent = (table: Table<BlacklistData>) => (
    <div className="relative w-full sm:w-auto">
      <IconSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search blacklist..."
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        className="h-9 pl-10 h-11 rounded-lg outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
      />
    </div>
  );

  return (
    <>
      <DataTable 
        data={blacklists || []}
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
                  loading: `Editing ${row.name || 'blacklist entry'}`,
                  success: "Blacklist entry updated successfully",
                  error: "Failed to update blacklist entry",
                });
              },
            },
            {
              label: "Remove",
              onClick: async (row) => {
                if (!row.phone) {
                  toast.error("Cannot remove entry: phone not found");
                  return;
                }
                try {
                  await removeFromBlacklist({ phone: row.phone });
                  toast.success("Entry removed from blacklist successfully");
                  mutateAll();
                } catch (error) {
                  toast.error("Failed to remove from blacklist");
                }
              },
              variant: "destructive",
            },
          ],
        }}
        onRowSelectionChange={React.useCallback((selectedRows: BlacklistData[]) => {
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
            <DialogTitle>Blacklist Entry Details</DialogTitle>
            <DialogDescription>
              {selectedBlacklist && (
                <div className="space-y-2 mt-2 text-sm">
                  <div><span className="font-semibold">Name:</span> {selectedBlacklist.name || 'N/A'}</div>
                  <div><span className="font-semibold">Phone:</span> {selectedBlacklist.phone}</div>
                  <div><span className="font-semibold">Reason:</span> {selectedBlacklist.reason || 'N/A'}</div>
                  <div><span className="font-semibold">Notes:</span> {selectedBlacklist.notes || 'N/A'}</div>
                  <div><span className="font-semibold">Added:</span> {selectedBlacklist.created_at ? new Date(selectedBlacklist.created_at).toLocaleDateString() : 'N/A'}</div>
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

export default BlacklistTable 