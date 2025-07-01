"use client";
import { DataTable } from '@/components/common/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icons } from '@/components/common/icons';
import React, { useEffect, useState } from 'react';
import { useOrders } from '@/hooks/useOrder';
import { OrderData } from '@/types/orderTypes';

interface OrdersTableProps {
  storeId: number;
}

const OrdersTable = ({ storeId }: OrdersTableProps) => {
  // Pagination and search state
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  // Use the orders hook
  const { orders, total, isLoading, error, mutate } = useOrders(
    storeId.toString(),
    page,
    limit,
    searchInput
  );

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      mutate();
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput, mutate]);

  // Define columns for the orders table
  const columns: ColumnDef<OrderData>[] = [
    { accessorKey: "order_id", header: "Order ID" },
    { accessorKey: "order_status", header: "Status" },
    { accessorKey: "billing_first_name", header: "Customer" },
    { accessorKey: "billing_phone", header: "Phone" },
    { accessorKey: "total_price", header: "Total" },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) =>
        row.original.created_at
          ? new Date(row.original.created_at).toLocaleDateString()
          : "N/A",
    },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="text-lg font-semibold">Orders</div>
        <div className="relative">
          <Icons.search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search orders..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="h-9 pl-9"
          />
        </div>
      </div>
      <DataTable
        data={orders}
        columns={columns}
        tableConfig={{
          enablePagination: true,
          pageSize: limit,
          pageSizeOptions: [10, 20, 30, 40, 50],
          showRowCount: true,
          enableSorting: true,
        }}
      />
    </div>
  );
};

export default OrdersTable;