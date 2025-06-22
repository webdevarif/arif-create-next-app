"use client";

import { getDashboardMenusByKeys } from '@/lib/routes';
import DashLayout from '@/components/layouts/DashLayout';
import Navbar from '@/components/app-sidebar/navbar';
import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/utils/seo';
import Heading from './heading';
import { DataTable } from '@/components/common/data-table';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconCircleCheckFilled, IconLoader, IconSearch } from '@tabler/icons-react';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import data from './data.json';
import { cn } from '@/lib/utils';

// export const metadata = allPagesMetadata.stores;

// Dashboard Menu - Customizable array                          
const dashMenus = getDashboardMenusByKeys(['DASHBOARD', 'STORES', 'SETTINGS']);

// Define the data type
interface StoreData {
  id: number;
  header: string;
  type: string;
  status: string;
  target: string;
  limit: string;
  reviewer: string;
}

// Define columns for the stores table
const columns: ColumnDef<StoreData>[] = [
  {
    accessorKey: "header",
    header: "Header",
    cell: ({ row }) => {
      return (
        <Button variant="link" className="text-foreground w-fit px-0 text-left">
          {row.original.header}
        </Button>
      )
    },
    enableHiding: false,
  },
  {
    accessorKey: "type",
    header: "Section Type",
    cell: ({ row }) => (
      <div className="w-32">
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {row.original.type}
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant="outline" className="text-muted-foreground px-1.5">
        {row.original.status === "Done" ? (
          <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400" />
        ) : (
          <IconLoader />
        )}
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "target",
    header: () => <div className="w-full text-right">Target</div>,
    cell: ({ row }) => (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
            loading: `Saving ${row.original.header}`,
            success: "Done",
            error: "Error",
          })
        }}
      >
        <Label htmlFor={`${row.original.id}-target`} className="sr-only">
          Target
        </Label>
        <Input
          className="hover:bg-input/30 focus-visible:bg-background dark:hover:bg-input/30 dark:focus-visible:bg-input/30 h-8 w-16 border-transparent bg-transparent text-right shadow-none focus-visible:border dark:bg-transparent"
          defaultValue={row.original.target}
          id={`${row.original.id}-target`}
        />
      </form>
    ),
  },
  {
    accessorKey: "limit",
    header: () => <div className="w-full text-right">Limit</div>,
    cell: ({ row }) => (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
            loading: `Saving ${row.original.header}`,
            success: "Done",
            error: "Error",
          })
        }}
      >
        <Label htmlFor={`${row.original.id}-limit`} className="sr-only">
          Limit
        </Label>
        <Input
          className="hover:bg-input/30 focus-visible:bg-background dark:hover:bg-input/30 dark:focus-visible:bg-input/30 h-8 w-16 border-transparent bg-transparent text-right shadow-none focus-visible:border dark:bg-transparent"
          defaultValue={row.original.limit}
          id={`${row.original.id}-limit`}
        />
      </form>
    ),
  },
  {
    accessorKey: "reviewer",
    header: "Reviewer",
    cell: ({ row }) => {
      const isAssigned = row.original.reviewer !== "Assign reviewer"

      if (isAssigned) {
        return row.original.reviewer
      }

      return (
        <>
          <Label htmlFor={`${row.original.id}-reviewer`} className="sr-only">
            Reviewer
          </Label>
          <Select>
            <SelectTrigger
              className="w-38"
              id={`${row.original.id}-reviewer`}
            >
              <SelectValue placeholder="Assign reviewer" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="Eddie Lake">Eddie Lake</SelectItem>
              <SelectItem value="Jamik Tashpulatov">
                Jamik Tashpulatov
              </SelectItem>
            </SelectContent>
          </Select>
        </>
      )
    },
  },
];

const StoresPage = () => {
  const handleAddStore = () => {
    // Handle add store action
    console.log('Add store clicked');
  };

  const handleRowSelectionChange = (selectedRows: StoreData[]) => {
    console.log('Selected rows:', selectedRows);
  };

  const handleRowClick = (row: StoreData) => {
    console.log('Row clicked:', row);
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
        </SelectContent>
      </Select>
      <Button variant="outline">Apply</Button>
      <Select>
        <SelectTrigger className="w-auto">
          <SelectValue placeholder="All dates" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="today">Today</SelectItem>
          <SelectItem value="yesterday">Yesterday</SelectItem>
        </SelectContent>
      </Select>
      <Button variant="outline">Filter</Button>
    </div>
  );

  const rightContent = (table: Table<StoreData>) => (
    <div className="relative">
      <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search..."
        value={(table.getState().globalFilter as string) ?? ""}
        onChange={(event) => table.setGlobalFilter(event.target.value)}
        className="h-9 pl-9"
      />
    </div>
  );

  return (
    <DashLayout
      sidebar={<Navbar menus={dashMenus} />}
      sidebarFooter={<MenuCard />}
    >
      <div className="space-y-8"> 
        <Heading className="mb-4"/>
        <Tabs defaultValue="all" className="w-full">
          <TabsList>
            <TabsTrigger value="all">All (17)</TabsTrigger>
            <TabsTrigger value="processing">Processing (15)</TabsTrigger>
            <TabsTrigger value="completed">Completed (2)</TabsTrigger>
            <TabsTrigger value="draft">Draft (4)</TabsTrigger>
            <TabsTrigger value="trash">Trash (1)</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="mt-4">
            <DataTable 
              data={data}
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
                    onClick: (row) => console.log('Edit:', row),
                  },
                  {
                    label: "Make a copy",
                    onClick: (row) => console.log('Copy:', row),
                  },
                  {
                    label: "Favorite",
                    onClick: (row) => console.log('Favorite:', row),
                  },
                  {
                    label: "Delete",
                    onClick: (row) => console.log('Delete:', row),
                    variant: "destructive",
                  },
                ],
              }}
              onRowSelectionChange={handleRowSelectionChange}
              onRowClick={handleRowClick}
            />
          </TabsContent>
          {/* You can add other TabsContent here to show filtered data */}
        </Tabs>
      </div>
    </DashLayout> 
  );
};

export default StoresPage;