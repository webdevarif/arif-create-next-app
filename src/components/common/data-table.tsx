"use client"

import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconDotsVertical,
  IconGripVertical,
  IconCircleCheckFilled,
  IconLoader,
} from "@tabler/icons-react"
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  Row,
  SortingState,
  Table as TableInstance,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

// Create a separate component for the drag handle
function DragHandle({ id }: { id: number | string }) {
  const { attributes, listeners } = useSortable({
    id,
  })

  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="text-muted-foreground size-7 hover:bg-transparent"
    >
      <IconGripVertical className="text-muted-foreground size-3" />
      <span className="sr-only">Drag to reorder</span>
    </Button>
  )
}

// Dynamic DataTable Props Interface
export interface DataTableProps<TData> {
  data: TData[]
  columns: ColumnDef<TData>[]
  // Header configuration
  headerConfig?: {
    leftContent?: React.ReactNode
    rightContent?: React.ReactNode | ((table: TableInstance<TData>) => React.ReactNode)
  }
  // Table configuration
  tableConfig?: {
    enableRowSelection?: boolean
    enableDragAndDrop?: boolean
    enablePagination?: boolean
    pageSize?: number
    pageSizeOptions?: number[]
    showRowCount?: boolean
    enableSorting?: boolean
    enableColumnFilters?: boolean
    total?: number
    totalPages?: number
  }
  // Row actions configuration
  rowActions?: {
    enableActions?: boolean
    actions?: {
      label: string
      onClick: (row: TData) => void
      variant?: 'default' | 'destructive'
    }[]
  }
  // Drawer configuration for row details
  drawerConfig?: {
    enableDrawer?: boolean
    drawerTitle?: (row: TData) => string
    drawerDescription?: (row: TData) => string
    drawerContent?: (row: TData) => React.ReactNode
    drawerFooter?: (row: TData) => React.ReactNode
  }
  // Callbacks
  onRowSelectionChange?: (selectedRows: TData[]) => void
  onDragEnd?: (reorderedData: TData[]) => void
  onRowClick?: (row: TData) => void
  // Pagination control
  currentPage?: number
  itemsPerPage?: number
  onPageChange?: (page: number) => void
  onPageSizeChange?: (size: number) => void
  isLoading?: boolean
  noDataComponent?: React.ReactNode;
}

export function DataTable<TData>({
  data: initialData,
  columns,
  headerConfig = {},
  tableConfig = {},
  rowActions = {},
  drawerConfig = {},
  onRowSelectionChange,
  onDragEnd,
  onRowClick,
  currentPage,
  itemsPerPage,
  onPageChange,
  onPageSizeChange,
  isLoading = false,
  noDataComponent,
}: DataTableProps<TData>) {
  // Use the data prop directly
  const data = initialData;
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = React.useState("")

  // Use controlled pagination from props
  const pageIndex = (currentPage ?? 1) - 1
  const pageSize = itemsPerPage ?? (tableConfig.pageSize || 10)

  const sortableId = React.useId()
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data?.map((item: any) => item.id || item) || [],
    [data]
  )

  // Enhanced columns with dynamic features
  const enhancedColumns = React.useMemo(() => {
    let enhancedCols = [...columns]

    // Add combined controls column as the very first column
    enhancedCols.unshift({
      id: "controls",
      header: ({ table }) => (
        <div className="flex items-center justify-start text-start w-[70px] min-w-[70px]">
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="me-auto mb-1"
          />
          <span className="font-mono text-muted-foreground font-normal leading-none">ID</span>
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2 w-[70px] min-w-[70px]">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
          {tableConfig.enableDragAndDrop && (
            <DragHandle id={(row.original as any).id || row.id} />
          )}
          <span className="font-mono text-xs text-muted-foreground">#{(row.original as any).id}</span>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    });

    // Remove any old drag, select, or ID columns if present
    enhancedCols = enhancedCols.filter(
      col => col.id !== "drag" && col.id !== "id" && col.id !== "select" && col.id !== "drag_id"
    );

    // Add actions column if enabled
    if (rowActions.enableActions) {
      enhancedCols.push({
        id: "actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
                size="icon"
              >
                <IconDotsVertical />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-32 row-actions">
              {rowActions.actions?.map((action, index) => (
                <DropdownMenuItem
                  key={index}
                  onClick={() => action.onClick(row.original)}
                  className={action.variant === 'destructive' ? 'text-red-500' : ''}
                >
                  {action.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      })
    }

    return enhancedCols
  }, [columns, tableConfig.enableDragAndDrop, rowActions])

  const table = useReactTable({
    data,
    columns: enhancedColumns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      globalFilter,
    },
    getRowId: (row) => (row as any).id?.toString() || Math.random().toString(),
    enableRowSelection: tableConfig.enableRowSelection,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    onGlobalFilterChange: setGlobalFilter,
  })

  // Handle row selection change
  React.useEffect(() => {
    if (onRowSelectionChange) {
      const selectedRows = table.getFilteredSelectedRowModel().rows.map(row => row.original)
      onRowSelectionChange(selectedRows)
    }
  }, [rowSelection, onRowSelectionChange, table])

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (active && over && active.id !== over.id) {
      onDragEnd?.(arrayMove(data, dataIds.indexOf(active.id), dataIds.indexOf(over.id)))
    }
  }

  function DraggableRow({ row }: { row: Row<TData> }) {
    const { transform, transition, setNodeRef, isDragging } = useSortable({
      id: (row.original as any).id || row.id,
    })

    const handleRowClick = (event: React.MouseEvent) => {
      // Check if the click target is an interactive element
      const target = event.target as HTMLElement;
      const isInteractiveElement = 
        target.closest('button') || 
        target.closest('input') || 
        target.closest('select') || 
        target.closest('[role="checkbox"]') ||
        target.closest('[data-radix-collection-item]') ||
        target.closest('.action-menu') ||
        target.closest('.row-actions') ||
        target.closest('[data-sortable-handle]');

      // Only navigate if not clicking on interactive elements
      if (!isInteractiveElement) {
        onRowClick?.(row.original);
      }
    };

    return (
      <TableRow
        data-state={row.getIsSelected() && "selected"}
        data-dragging={isDragging}
        ref={setNodeRef}
        className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80 cursor-pointer hover:z-[100] focus-within:z-[100]"
        style={{
          transform: CSS.Transform.toString(transform),
          transition: transition,
        }}
        onClick={handleRowClick}
      >
        {row.getVisibleCells().map((cell) => {
          return (
            <TableCell key={cell.id} className={(cell.column.columnDef.meta as any)?.className}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          );
        })}
      </TableRow>
    )
  }

  function RegularRow({ row }: { row: Row<TData> }) {
    const handleRowClick = (event: React.MouseEvent) => {
      // Check if the click target is an interactive element
      const target = event.target as HTMLElement;
      const isInteractiveElement = 
        target.closest('button') || 
        target.closest('input') || 
        target.closest('select') || 
        target.closest('[role="checkbox"]') ||
        target.closest('[data-radix-collection-item]') ||
        target.closest('.action-menu') ||
        target.closest('.row-actions');

      // Only navigate if not clicking on interactive elements
      if (!isInteractiveElement) {
        onRowClick?.(row.original);
      }
    };

    return (
      <TableRow
        data-state={row.getIsSelected() && "selected"}
        className="cursor-pointer hover:z-[100] focus-within:z-[100]"
        onClick={handleRowClick}
      >
        {row.getVisibleCells().map((cell) => {
          return (
            <TableCell key={cell.id} className={(cell.column.columnDef.meta as any)?.className}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          );
        })}
      </TableRow>
    )
  }

  return (
    <div className="w-full flex flex-col justify-start gap-6">
      {/* Header Section */}
      {(headerConfig.leftContent || headerConfig.rightContent) && (
        <div className="flex items-center justify-between flex-wrap gap-y-3">
          {/* Left Content */}
          <div className="flex items-center gap-2 flex-wrap">
            {headerConfig.leftContent}
          </div>

          {/* Right Content */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {typeof headerConfig.rightContent === "function"
              ? headerConfig.rightContent(table)
              : headerConfig.rightContent}
          </div>
        </div>
      )}

      {/* Table Content */}
      <div className="relative flex flex-col gap-4 overflow-auto">
        <div className="overflow-hidden rounded-lg border">
          {tableConfig.enableDragAndDrop ? (
            <DndContext
              collisionDetection={closestCenter}
              modifiers={[restrictToVerticalAxis]}
              onDragEnd={handleDragEnd}
              sensors={sensors}
              id={sortableId}
            >
              <Table>
                <TableHeader className="bg-primary-foreground sticky top-0 z-10">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        return (
                          <TableHead key={header.id} colSpan={header.colSpan} className={(header.column.columnDef.meta as any)?.className}>
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody className="**:data-[slot=table-cell]:first:w-8 bg-primary-foreground">
                  {isLoading ? (
                    Array.from({ length: tableConfig.pageSize || 10 }).map((_, idx) => (
                      <TableRow key={idx}>
                        {enhancedColumns.map((col, colIdx) => (
                          <TableCell key={colIdx} className={(col as any).meta?.className}>
                            <div className="animate-pulse h-4 bg-muted rounded w-full" style={{ minHeight: 16 }} />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    table.getRowModel().rows?.length ? (
                      <SortableContext
                        items={dataIds}
                        strategy={verticalListSortingStrategy}
                      >
                        {table.getRowModel().rows.map((row) => (
                          <DraggableRow key={row.id} row={row} />
                        ))}
                      </SortableContext>
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={enhancedColumns.length}
                          className="h-24 text-center"
                        >
                          {noDataComponent ?? "No results."}
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </DndContext>
          ) : (
            <Table>
              <TableHeader className="bg-primary-foreground sticky top-0 z-10">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead key={header.id} colSpan={header.colSpan} className={(header.column.columnDef.meta as any)?.className}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="bg-primary-foreground">
                {isLoading ? (
                  Array.from({ length: tableConfig.pageSize || 10 }).map((_, idx) => (
                    <TableRow key={idx}>
                      {enhancedColumns.map((col, colIdx) => (
                        <TableCell key={colIdx} className={(col as any).meta?.className}>
                          <div className="animate-pulse h-4 bg-muted rounded w-full" style={{ minHeight: 16 }} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <RegularRow key={row.id} row={row} />
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={enhancedColumns.length}
                        className="h-24 text-center"
                      >
                        {noDataComponent ?? "No results."}
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Custom Pagination Controls for Server-side Pagination */}
        {typeof currentPage === 'number' && typeof itemsPerPage === 'number' && onPageChange && onPageSizeChange && (
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-2">
              <span>Rows per page</span>
              <Select
                value={String(itemsPerPage)}
                onValueChange={value => onPageSizeChange(Number(value))}
              >
                <SelectTrigger className="w-20">
                  <SelectValue placeholder={itemsPerPage} />
                </SelectTrigger>
                <SelectContent side="top">
                  {(tableConfig.pageSizeOptions || [5, 10, 20, 50]).map((pageSize) => (
                    <SelectItem key={String(pageSize)} value={String(pageSize)}>
                      {String(pageSize)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => onPageChange(1)}
                disabled={currentPage === 1}
              >
                <IconChevronsLeft />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <IconChevronLeft />
              </Button>
              <span>
                Page {currentPage} of {tableConfig.totalPages || Math.max(1, Math.ceil((tableConfig.total || 0) / itemsPerPage))}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={tableConfig.totalPages ? currentPage >= tableConfig.totalPages : false}
              >
                <IconChevronRight />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => onPageChange(tableConfig.totalPages || 1)}
                disabled={tableConfig.totalPages ? currentPage >= tableConfig.totalPages : false}
              >
                <IconChevronsRight />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
