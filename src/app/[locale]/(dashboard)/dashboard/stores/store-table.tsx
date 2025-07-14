"use client";
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconSearch } from '@tabler/icons-react';
import { toast } from 'sonner';
import { StoreWithConnection } from '@/types';
import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { SkeletonTable } from '@/components/common/skeleton';
import { Icons } from '@/components/icons';
import { useDispatch, useSelector } from 'react-redux';
import { 
  selectFilteredStores, 
  selectStoresLoading, 
  selectStoresError, 
  selectSelectedStores,
  selectFilters,
  setSelectedStores,
  setFilters,
  setStores
} from '@/store/storeSlice';
import { AppDispatch, RootState, store } from '@/store';
import { useTranslations } from 'next-intl';

interface StoreTableProps {
  initialStores: StoreWithConnection[];
}

const StoreTable = ({ initialStores }: StoreTableProps) => { 
  const router = useRouter(); 
  const dispatch = useDispatch<AppDispatch>();
  const { data: session, status } = useSession();
  const t = useTranslations('Store');
  const tTable = useTranslations('StoreTable');
  
  // Redux selectors
  const stores = useSelector(selectFilteredStores);
  const loading = useSelector(selectStoresLoading);
  const error = useSelector(selectStoresError);
  const selectedStores = useSelector(selectSelectedStores);
  const filters = useSelector(selectFilters);

  // Hydration state
  const [hydrated, setHydrated] = useState(false);

  // Initialize stores in Redux on mount
  useEffect(() => {
    dispatch(setStores(initialStores));
    setHydrated(true);
    setTimeout(() => {
      // Log the Redux state after hydration
      console.log('Redux stores after hydration:', store.getState().stores.stores);
    }, 100);
  }, [dispatch, initialStores]);

  // Event handlers
  const handleStoreClick = useCallback((store: any) => {
    if (!store.id) return;
    router.push(`/dashboard/${store.id}`);
  }, [router]);

  const handleBulkAction = useCallback((action: string) => {
    if (selectedStores.length === 0) {
      toast.error(tTable('selectFirst'));
      return;
    }

    switch (action) {
      case 'delete':
        toast.promise(
          new Promise((resolve) => setTimeout(resolve, 1000)),
          {
            loading: tTable('deleting', { count: selectedStores.length }),
            success: tTable('deleted', { count: selectedStores.length }),
            error: tTable('deleteFailed'),
          }
        );
        break;
      default:
        break;
    }
  }, [selectedStores, tTable]);

  const handleFilterChange = useCallback((status: string) => {
    dispatch(setFilters({ status: status as any }));
  }, [dispatch]);

  const handleSearchChange = useCallback((search: string) => {
    dispatch(setFilters({ search }));
  }, [dispatch]);

  const handleRowSelectionChange = useCallback((selectedRows: any[]) => {
    const selectedIds = selectedRows.map((row: any) => row.id);
    dispatch(setSelectedStores(selectedIds));
  }, [dispatch]);

  // Use hydrated to control loading
  const isLoading = !hydrated;

  // Show error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
          <Icons.alert className="h-8 w-8 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
          {tTable('errorTitle')}
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-center mb-6 max-w-md">
          {error}
        </p>
        <Button 
          onClick={() => {
            dispatch(setStores(initialStores));
            setHydrated(true);
          }}
          variant="outline"
        >
          {tTable('tryAgain')}
        </Button>
      </div>
    );
  }

  // Status cell component
  const StatusCell = ({ row }: { row: any }) => {
    const store = row.original;
    const isVerified = store.is_verified;

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        isVerified 
          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      }`}>
        {isVerified ? t('verified') : t('pending')}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header with filters */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Select onValueChange={handleBulkAction}>
            <SelectTrigger className="w-auto">
              <SelectValue placeholder={tTable('bulkActions')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="delete">{tTable('deleteSelected')}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filters.status} onValueChange={handleFilterChange}>
            <SelectTrigger className="w-auto">
              <SelectValue placeholder={tTable('allStatus')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tTable('allStores')}</SelectItem>
              <SelectItem value="verified">{tTable('verifiedOnly')}</SelectItem>
              <SelectItem value="pending">{tTable('pendingVerification')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="relative">
          <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={tTable('searchPlaceholder')}
            value={filters.search}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="h-9 pl-9 w-64"
          />
        </div>
      </div>

      {/* DataTable */}
      <DataTable 
        data={stores}
        columns={[
          {
            accessorKey: "name",
            header: t('name'),
          },
          {
            accessorKey: "url",
            header: t('url'),
          },
          {
            accessorKey: "is_verified",
            header: t('status'),
            cell: StatusCell,
          },
        ]}
        tableConfig={{
          enableRowSelection: true,
          enablePagination: true,
          pageSize: 10,
        }}
        onRowSelectionChange={handleRowSelectionChange}
        onRowClick={handleStoreClick}
        isLoading={isLoading}
        noDataComponent={
          <div className="flex flex-col items-center justify-center py-8">
            <Icons.storePlus className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            <div className="font-semibold">{tTable('noStores')}</div>
            <div className="text-sm text-muted-foreground">
              {tTable('noStoresDescription')}
            </div>
          </div>
        }
      />
    </div>
  );
};

export default StoreTable;