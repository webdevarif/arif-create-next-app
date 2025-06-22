"use client";
import { DataTable } from '@/components/common/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconCircleCheckFilled, IconLoader, IconSearch, IconExternalLink, IconKey, IconCalendar, IconCopy } from '@tabler/icons-react';
import { toast } from 'sonner';
import { Store } from '@/types/storeTypes'
import React from 'react'
import { useRouter } from 'next/navigation';

const StoreTable = ({ stores }: { stores: Store[] | null }) => { 
  const router = useRouter(); 
  // Function to copy API key to clipboard

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('API key copied to clipboard');
    } catch (err) {
      toast.error('Failed to copy API key');
    }
  };

  // Define columns for the stores table inside the component
  const columns: ColumnDef<Store>[] = [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          #{row.original.id}
        </Badge>
      ),
    },
    {
      accessorKey: "name",
      header: "Store Name",
      cell: ({ row }) => {
        return (
          <div className="flex flex-col gap-1">
            <Button variant="link" className="text-foreground w-fit px-0 text-left h-auto p-0">
              {row.original.name || 'Unnamed Store'}
            </Button>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <IconExternalLink className="h-3 w-3" />
              <span className="truncate max-w-40">{row.original.url}</span>
            </div>
          </div>
        )
      },
      enableHiding: false,
    },
    {
      accessorKey: "api_key",
      header: "API Key",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.api_key ? (
            <Button
              variant="outline"
              size="sm"
              className="text-muted-foreground rounded-full px-3 font-mono text-xs h-auto py-1 hover:bg-muted/50 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                copyToClipboard(row.original.api_key!);
              }}
            >
          <IconCopy className="h-4 w-4 text-muted-foreground me-2" />
              {row.original.api_key.slice(0, 16)}...
            </Button>
          ) : (
            <Badge variant="outline" className="text-muted-foreground px-1.5 font-mono text-xs">
              Not generated
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: "is_verified",
      header: "Status",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-muted-foreground px-1.5">
            {row.original.is_verified ? (
              <>
                <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400 h-3 w-3 mr-1" />
                Verified
              </>
            ) : (
              <>
                <IconLoader className="h-3 w-3 mr-1 animate-spin" />
                Pending
              </>
            )}
          </Badge>
          <Badge variant={row.original.is_active ? "primary" : "destructive"}>
            {row.original.is_active ? "Connected" : "Disconnected"}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <IconCalendar className="h-3 w-3" />
          {row.original.created_at ? new Date(row.original.created_at).toLocaleDateString() : 'N/A'}
        </div>
      ),
    },
  ];

  const handleRowSelectionChange = (selectedRows: Store[]) => {
    console.log('Selected rows:', selectedRows);
  };

  const handleRowClick = (row: Store) => {
    console.log('Row clicked:', row);
    router.push(`/dashboard/${row.id}`);
  };

  // Custom header content
  const leftContent = (
    <div className="flex items-center gap-2 flex-wrap">
      <Select>
        <SelectTrigger className="w-auto">
          <SelectValue placeholder="Bulk actions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="delete">Delete selected</SelectItem>
          <SelectItem value="activate">Activate selected</SelectItem>
          <SelectItem value="deactivate">Deactivate selected</SelectItem>
        </SelectContent>
      </Select>
      <Button variant="outline">Apply</Button>
      <Select>
        <SelectTrigger className="w-auto">
          <SelectValue placeholder="All status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All stores</SelectItem>
          <SelectItem value="verified">Verified only</SelectItem>
          <SelectItem value="pending">Pending verification</SelectItem>
          <SelectItem value="active">Active only</SelectItem>
          <SelectItem value="inactive">Inactive only</SelectItem>
        </SelectContent>
      </Select>
      <Button variant="outline">Filter</Button>
    </div>
  );

  const rightContent = (table: Table<Store>) => (
    <div className="relative">
      <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search stores..."
        value={(table.getState().globalFilter as string) ?? ""}
        onChange={(event) => table.setGlobalFilter(event.target.value)}
        className="h-9 pl-9"
      />
    </div>
  );

  // Calculate counts for tabs
  const allCount = stores?.length || 0;
  const verifiedCount = stores?.filter(store => store.is_verified).length || 0;
  const pendingCount = stores?.filter(store => !store.is_verified).length || 0;
  const activeCount = stores?.filter(store => store.is_active).length || 0;
  const inactiveCount = stores?.filter(store => !store.is_active).length || 0;

  return (
    <Tabs defaultValue="all" className="w-full">
      <TabsList>
        <TabsTrigger value="all">All ({allCount})</TabsTrigger>
        <TabsTrigger value="verified">Verified ({verifiedCount})</TabsTrigger>
        <TabsTrigger value="pending">Pending ({pendingCount})</TabsTrigger>
        <TabsTrigger value="active">Active ({activeCount})</TabsTrigger>
        <TabsTrigger value="inactive">Inactive ({inactiveCount})</TabsTrigger>
      </TabsList>
      <TabsContent value="all" className="mt-4">
        <DataTable 
          data={stores || []}
          columns={columns}
          headerConfig={{
            leftContent: leftContent,
            rightContent: rightContent,
          }}
          tableConfig={{
            enableRowSelection: true,
            enableDragAndDrop: true,
            enablePagination: true,
            pageSize: 10,
            pageSizeOptions: [10, 20, 30, 40, 50],
            showRowCount: true,
            enableSorting: true,
            enableColumnFilters: true,
          }}
          rowActions={{
            enableActions: true,
            actions: [
              {
                label: "Edit",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}/settings`);
                },
              },
              {
                label: "View Details",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}`);
                },
              },
              {
                label: "Regenerate API Key",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
                    loading: `Regenerating API key for ${row.name || 'store'}`,
                    success: "API key regenerated successfully",
                    error: "Failed to regenerate API key",
                  });
                },
              },
              {
                label: "Delete",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                    loading: `Deleting ${row.name || 'store'}`,
                    success: "Store deleted successfully",
                    error: "Failed to delete store",
                  });
                },
                variant: "destructive",
              },
            ],
          }}
          onRowSelectionChange={handleRowSelectionChange}
          onRowClick={handleRowClick}
        />
      </TabsContent>
      <TabsContent value="verified" className="mt-4">
        <DataTable 
          data={stores?.filter(store => store.is_verified) || []}
          columns={columns}
          headerConfig={{
            leftContent: leftContent,
            rightContent: rightContent,
          }}
          tableConfig={{
            enableRowSelection: true,
            enableDragAndDrop: true,
            enablePagination: true,
            pageSize: 10,
            pageSizeOptions: [10, 20, 30, 40, 50],
            showRowCount: true,
            enableSorting: true,
            enableColumnFilters: true,
          }}
          rowActions={{
            enableActions: true,
            actions: [
              {
                label: "Edit",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}/settings`);
                },
              },
              {
                label: "View Details",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}`);
                },
              },
              {
                label: "Regenerate API Key",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
                    loading: `Regenerating API key for ${row.name || 'store'}`,
                    success: "API key regenerated successfully",
                    error: "Failed to regenerate API key",
                  });
                },
              },
              {
                label: "Delete",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                    loading: `Deleting ${row.name || 'store'}`,
                    success: "Store deleted successfully",
                    error: "Failed to delete store",
                  });
                },
                variant: "destructive",
              },
            ],
          }}
          onRowSelectionChange={handleRowSelectionChange}
          onRowClick={handleRowClick}
        />
      </TabsContent>
      <TabsContent value="pending" className="mt-4">
        <DataTable 
          data={stores?.filter(store => !store.is_verified) || []}
          columns={columns}
          headerConfig={{
            leftContent: leftContent,
            rightContent: rightContent,
          }}
          tableConfig={{
            enableRowSelection: true,
            enableDragAndDrop: true,
            enablePagination: true,
            pageSize: 10,
            pageSizeOptions: [10, 20, 30, 40, 50],
            showRowCount: true,
            enableSorting: true,
            enableColumnFilters: true,
          }}
          rowActions={{
            enableActions: true,
            actions: [
              {
                label: "Verify",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                    loading: `Verifying ${row.name || 'store'}`,
                    success: "Store verified successfully",
                    error: "Failed to verify store",
                  });
                },
              },
              {
                label: "Edit",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}/settings`);
                },
              },
              {
                label: "View Details",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}`);
                },
              },
              {
                label: "Delete",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                    loading: `Deleting ${row.name || 'store'}`,
                    success: "Store deleted successfully",
                    error: "Failed to delete store",
                  });
                },
                variant: "destructive",
              },
            ],
          }}
          onRowSelectionChange={handleRowSelectionChange}
          onRowClick={handleRowClick}
        />
      </TabsContent>
      <TabsContent value="active" className="mt-4">
        <DataTable 
          data={stores?.filter(store => store.is_active) || []}
          columns={columns}
          headerConfig={{
            leftContent: leftContent,
            rightContent: rightContent,
          }}
          tableConfig={{
            enableRowSelection: true,
            enableDragAndDrop: true,
            enablePagination: true,
            pageSize: 10,
            pageSizeOptions: [10, 20, 30, 40, 50],
            showRowCount: true,
            enableSorting: true,
            enableColumnFilters: true,
          }}
          rowActions={{
            enableActions: true,
            actions: [
              {
                label: "Deactivate",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                    loading: `Deactivating ${row.name || 'store'}`,
                    success: "Store deactivated successfully",
                    error: "Failed to deactivate store",
                  });
                },
              },
              {
                label: "Edit",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}/settings`);
                },
              },
              {
                label: "View Details",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}`);
                },
              },
              {
                label: "Delete",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                    loading: `Deleting ${row.name || 'store'}`,
                    success: "Store deleted successfully",
                    error: "Failed to delete store",
                  });
                },
                variant: "destructive",
              },
            ],
          }}
          onRowSelectionChange={handleRowSelectionChange}
          onRowClick={handleRowClick}
        />
      </TabsContent>
      <TabsContent value="inactive" className="mt-4">
        <DataTable 
          data={stores?.filter(store => !store.is_active) || []}
          columns={columns}
          headerConfig={{
            leftContent: leftContent,
            rightContent: rightContent,
          }}
          tableConfig={{
            enableRowSelection: true,
            enableDragAndDrop: true,
            enablePagination: true,
            pageSize: 10,
            pageSizeOptions: [10, 20, 30, 40, 50],
            showRowCount: true,
            enableSorting: true,
            enableColumnFilters: true,
          }}
          rowActions={{
            enableActions: true,
            actions: [
              {
                label: "Activate",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                    loading: `Activating ${row.name || 'store'}`,
                    success: "Store activated successfully",
                    error: "Failed to activate store",
                  });
                },
              },
              {
                label: "Edit",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}/settings`);
                },
              },
              {
                label: "View Details",
                onClick: (row) => {
                  router.push(`/dashboard/${row.id}`);
                },
              },
              {
                label: "Delete",
                onClick: (row) => {
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                    loading: `Deleting ${row.name || 'store'}`,
                    success: "Store deleted successfully",
                    error: "Failed to delete store",
                  });
                },
                variant: "destructive",
              },
            ],
          }}
          onRowSelectionChange={handleRowSelectionChange}
          onRowClick={handleRowClick}
        />
      </TabsContent>
    </Tabs>
  )
}

export default StoreTable