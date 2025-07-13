"use client";
import { DataTable } from '@/components/common/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconSearch } from '@tabler/icons-react';
import { toast } from 'sonner';
import { StoreWithConnection } from '@/types';
import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createStoreTableColumns, createStoreTableActions } from '@/components/common/store-components';
import { useConnectionStatus } from '@/hooks/useStore';
import { StoreConnectionStatus } from '@/app/[locale]/services/main';

// Store status type
type StoreStatus = StoreConnectionStatus;

const StoreTable = ({ stores }: { stores: StoreWithConnection[] | null }) => { 
  const router = useRouter(); 
  const { connectionStatuses, checkStatus } = useConnectionStatus(stores);

  // Event handlers
  const handleStoreClick = useCallback((store: StoreWithConnection) => {
    if (!store.id) return;
    const status = connectionStatuses[store.id];
    if (status === 'connected') {
      router.push(`/dashboard/${store.id}`);
    } else if (status === 'checking') {
      toast.info('Connection status is currently being checked.');
    } else {
      toast.info('Store is not connected. Please run a connection check first.');
    }
  }, [connectionStatuses, router]);

  const handleEditStore = useCallback((storeId: number) => {
    router.push(`/dashboard/${storeId}/settings`);
  }, [router]);

  const handleViewDetails = useCallback((storeId: number) => {
    router.push(`/dashboard/${storeId}`);
  }, [router]);

  const handleRegenerateApiKey = useCallback((store: StoreWithConnection) => {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
      loading: `Regenerating API key for ${store.name || 'store'}`,
      success: "API key regenerated successfully",
      error: "Failed to regenerate API key",
    });
  }, []);

  const handleDeleteStore = useCallback((store: StoreWithConnection) => {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
      loading: `Deleting ${store.name || 'store'}`,
      success: "Store deleted successfully",
      error: "Failed to delete store",
    });
  }, []);

  const handleVerifyStore = useCallback((store: StoreWithConnection) => {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
      loading: `Verifying ${store.name || 'store'}`,
      success: "Store verified successfully",
      error: "Failed to verify store",
    });
  }, []);

  const handleActivateStore = useCallback((store: StoreWithConnection) => {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
      loading: `Activating ${store.name || 'store'}`,
      success: "Store activated successfully",
      error: "Failed to activate store",
    });
  }, []);

  const handleDeactivateStore = useCallback((store: StoreWithConnection) => {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
      loading: `Deactivating ${store.name || 'store'}`,
      success: "Store deactivated successfully",
      error: "Failed to deactivate store",
    });
  }, []);

  // Create table configuration
  const tableConfig = {
    connectionStatuses,
    onStoreClick: handleStoreClick,
    onCheckConnection: checkStatus,
    onEditStore: handleEditStore,
    onViewDetails: handleViewDetails,
    onRegenerateApiKey: handleRegenerateApiKey,
    onDeleteStore: handleDeleteStore,
    onVerifyStore: handleVerifyStore,
    onActivateStore: handleActivateStore,
    onDeactivateStore: handleDeactivateStore,
  };

  const columns = createStoreTableColumns(tableConfig);
  const actions = createStoreTableActions(tableConfig);

  // Common table configuration
  const commonTableConfig = {
    enableRowSelection: true,
    enableDragAndDrop: true,
    enablePagination: true,
    pageSize: 10,
    pageSizeOptions: [10, 20, 30, 40, 50],
    showRowCount: true,
    enableSorting: true,
    enableColumnFilters: true,
  };

  // Common header configuration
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

  const rightContent = (table: any) => (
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
  const activeCount = stores?.filter(store => store.id && connectionStatuses[store.id] === 'connected').length || 0;
  const inactiveCount = stores?.filter(store => store.id && connectionStatuses[store.id] !== 'connected').length || 0;

  // Helper function to create DataTable
  const createDataTable = (data: StoreWithConnection[], tableActions: any[]) => (
    <DataTable 
      data={data}
      columns={columns}
      headerConfig={{
        leftContent,
        rightContent,
      }}
      tableConfig={commonTableConfig}
      rowActions={{
        enableActions: true,
        actions: tableActions,
      }}
      onRowSelectionChange={(selectedRows) => console.log('Selected rows:', selectedRows)}
      onRowClick={handleStoreClick}
    />
  );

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
        {createDataTable(stores || [], actions.baseActions)}
      </TabsContent>
      
      <TabsContent value="verified" className="mt-4">
        {createDataTable(stores?.filter(store => store.is_verified) || [], actions.baseActions)}
      </TabsContent>
      
      <TabsContent value="pending" className="mt-4">
        {createDataTable(stores?.filter(store => !store.is_verified) || [], actions.pendingActions)}
      </TabsContent>
      
      <TabsContent value="active" className="mt-4">
        {createDataTable(stores?.filter(store => store.id && connectionStatuses[store.id] === 'connected') || [], actions.activeActions)}
      </TabsContent>
      
      <TabsContent value="inactive" className="mt-4">
        {createDataTable(stores?.filter(store => store.id && connectionStatuses[store.id] !== 'connected') || [], actions.inactiveActions)}
      </TabsContent>
    </Tabs>
  );
};

export default StoreTable;