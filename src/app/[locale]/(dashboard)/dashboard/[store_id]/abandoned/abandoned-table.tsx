"use client";
import React, { useState } from 'react';
import { DataTable } from '@/components/common/data-table';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconSearch, IconEye, IconCheck, IconTrash } from '@tabler/icons-react';
import { AbandonedData } from '@/types';
import { useAbandoned } from '@/hooks/useAbandoned';
import { toast } from 'sonner';

interface AbandonedTableProps {
  storeId: number;
}

const AbandonedTable: React.FC<AbandonedTableProps> = ({ storeId }) => {
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('created_at_desc');
  const [selectedRows, setSelectedRows] = useState<AbandonedData[]>([]);

  const {
    abandoned,
    pagination,
    isLoading,
    mutate,
  } = useAbandoned(storeId, searchInput, true, currentPage, itemsPerPage, sortOption);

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
        toast.info('View details not implemented yet');
      },
      variant: 'default',
    },
    {
      label: 'Confirm/Place Order',
      onClick: (row: AbandonedData) => {
        toast.info('Place order not implemented yet');
      },
      variant: 'default',
    },
    {
      label: 'Remove',
      onClick: async (row: AbandonedData) => {
        toast.info('Remove not implemented yet');
      },
      variant: 'destructive',
    },
  ];

  return (
    <DataTable
      data={abandoned}
      columns={columns}
      isLoading={isLoading}
      headerConfig={{
        leftContent: null,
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
  );
};

export default AbandonedTable; 