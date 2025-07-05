"use client";
import React, { useState, useCallback, useEffect } from 'react';
import { DataTable } from '@/components/common/data-table';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconSearch, IconEdit, IconTrash, IconEye, IconPhone, IconMail, IconMapPin, IconCalendar, IconPackage, IconTruck, IconClock, IconX } from '@tabler/icons-react';
import { OrderEntity, StoreEntityData } from '@/types';
import { useRouter, useSearchParams } from 'next/navigation';
import { useOrders } from '@/hooks/useOrder';
import { toast } from 'sonner';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogOverlay } from '@/components/ui/dialog';
import { API_ROUTES } from '@/lib/routes';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetClose } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { useNProgressFetch } from '@/hooks/useNProgress';
import { TrackingDetailsSkeleton } from '@/components/common/skeleton';

interface OrdersTableProps {
  storeId: number;
  store: StoreEntityData | null;
  onOrderAdded?: boolean;
}

const OrdersTable = ({ storeId, store, onOrderAdded }: OrdersTableProps) => { 
  const router = useRouter();
  const searchParams = useSearchParams();
  const { fetchWithProgress } = useNProgressFetch();

  // Initialize state from URL or defaults
  const initialPage = Number(searchParams.get('page')) || 1;
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('date_desc');
  const [searchInput, setSearchInput] = useState('');

  // Use the orders hook with current state
  const { 
    orders, 
    total,
    isLoading, 
    error, 
    mutate
  } = useOrders(storeId.toString(), currentPage, itemsPerPage, searchInput);

  // Calculate pagination info
  const totalPages = Math.ceil(total / itemsPerPage);
  const pagination = {
    current_page: currentPage,
    per_page: itemsPerPage,
    total: total,
    total_pages: totalPages,
    has_next: currentPage < totalPages,
    has_prev: currentPage > 1
  };

  // Refresh data when an order is added
  useEffect(() => {
    if (onOrderAdded) {
      mutate();
    }
  }, [onOrderAdded, mutate]);

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setCurrentPage(1); // Reset to first page when searching
    }, 300); // 300ms debounce

    return () => clearTimeout(handler);
  }, [searchInput]);

  // When changing page size, reset to first page and update URL
  const handlePageSizeChange = (size: number) => {
    console.log('[OrdersTable] handlePageSizeChange called with size:', size);
    setItemsPerPage(size);
    setCurrentPage(1);
    router.replace(`?page=1`);
  };

  // On page change, update state and URL, but prevent navigation to non-existent pages
  const handlePageChange = (page: number) => {
    console.log('[OrdersTable] handlePageChange called with page:', page);
    if (page < 1 || page > totalPages) {
      console.log('[OrdersTable] Page change blocked - invalid page');
      return;
    }
    setCurrentPage(page);
    router.replace(`?page=${page}`);
  };

  // On mount, sync state with URL
  useEffect(() => {
    const pageFromUrl = Number(searchParams.get('page')) || 1;
    if (pageFromUrl !== currentPage) {
      setCurrentPage(pageFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Function to copy phone to clipboard
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Phone number copied to clipboard');
    } catch (err) {
      toast.error('Failed to copy phone number');
    }
  };

  const [selectedOrder, setSelectedOrder] = useState<OrderEntity | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState('');
  const [selectedRows, setSelectedRows] = useState<OrderEntity[]>([]);
  const [editingStatus, setEditingStatus] = useState<number | null>(null);
  const [existingIdInput, setExistingIdInput] = useState<string>('');
  const [showExistingIdInput, setShowExistingIdInput] = useState<number | null>(null);

  // Timeline sheet state
  const [timelineSheetOpen, setTimelineSheetOpen] = useState(false);
  const [addConsignmentSheetOpen, setAddConsignmentSheetOpen] = useState(false);
  const [sheetOrder, setSheetOrder] = useState<OrderEntity | null>(null);
  const [sheetConsignmentType, setSheetConsignmentType] = useState<'steadfast' | 'pathao' | null>(null);
  const [existingConsignmentId, setExistingConsignmentId] = useState('');
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);

  // Helper to check if couriers are activated
  const isSteadfastActive = !!store?.steadfast_apikey;
  const isPathaoActive = !!store?.pathao_client_id && !!store?.pathao_client_secret;

  const handleBulkApply = async () => {
    if (!bulkAction || selectedRows.length === 0) return;
    if (bulkAction === 'delete') {
      try {
        const ids = selectedRows.map(row => row.id).filter((id): id is number => id !== undefined);
        
        console.log('[OrdersTable] Bulk delete - Selected IDs:', ids);
        
        if (ids.length === 0) {
          toast.error('No valid orders selected for deletion');
          return;
        }

        // Show confirmation dialog
        const confirmed = window.confirm(`Are you sure you want to delete ${ids.length} order(s)? This action cannot be undone.`);
        if (!confirmed) {
          return;
        }

        toast.loading(`Deleting ${ids.length} orders...`);
        
        console.log('[OrdersTable] Bulk delete - Making API request to:', API_ROUTES.ORDERS.BULK_ACTIONS(storeId));
        
        const res = await fetch(API_ROUTES.ORDERS.BULK_ACTIONS(storeId), {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ids })
        });

        const result = await res.json();
        
        console.log('[OrdersTable] Bulk delete - API response:', result);
        
        if (result.success) {
          toast.success(`Successfully deleted ${result.data.deletedCount} orders`);
          // Refresh the data
          mutate();
          // Clear selection
          setSelectedRows([]);
          setBulkAction('');
        } else {
          toast.error(result.error || 'Failed to delete orders');
        }
      } catch (error) {
        console.error('Bulk delete error:', error);
        toast.error('Failed to delete orders. Please try again.');
      }
    } else if (bulkAction === 'export') {
      toast.info(`Exporting ${selectedRows.length} orders (not implemented)`);
      // Implement actual export logic here if needed
    } else {
      toast.info(`Bulk action '${bulkAction}' on ${selectedRows.length} orders (not implemented)`);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: string, consignmentId?: string) => {
    if (newStatus === 'existing_id') {
      setShowExistingIdInput(orderId);
      setEditingStatus(null);
      // If consignmentId is provided, handle submission logic here
      if (consignmentId && consignmentId.trim()) {
        // TODO: Implement logic to update order with existing consignment ID
        toast.success(`Consignment ID ${consignmentId} added for order #${orderId}`);
        setShowExistingIdInput(null);
        setExistingIdInput('');
      }
      return;
    } else if (newStatus === 'steadfast') {
      setEditingStatus(null);
      // Find the order data
      const order = orders.find(o => o.id === orderId);
      
      // DEBUG: Log the order lookup
      console.log('[OrdersTable] DEBUG - Order lookup:', {
        orderId,
        orderIdType: typeof orderId,
        ordersLength: orders.length,
        orderFound: !!order,
        order: order ? {
          id: order.id,
          idType: typeof order.id,
          name: order.name,
          invoice: order.invoice,
          store_id: order.store_id
        } : null
      });
      
      if (!order) {
        console.error('[OrdersTable] ERROR - Order not found in orders array:', { orderId, ordersCount: orders.length });
        toast.error('Order not found. Please refresh the page and try again.');
        return;
      }
      
      // Only allow if order.id is a valid number
      if (!order.id || typeof order.id !== 'number' || isNaN(order.id)) {
        console.error('[OrdersTable] ERROR - Order ID is invalid:', { 
          orderId: order.id, 
          orderIdType: typeof order.id,
          order: { id: order.id, name: order.name, invoice: order.invoice }
        });
        toast.error('Order is not yet saved. Please wait and try again.');
        return;
      }

      console.log('[OrdersTable] Order data:', order);
      console.log('[OrdersTable] DEBUG - Order ID check:', {
        orderId,
        orderIdType: typeof orderId,
        orderIdValue: order.id,
        orderIdValueType: typeof order.id,
        isOrderIdValid: !!(order.id && typeof order.id === 'number' && !isNaN(order.id))
      });
      
      // Use the order's existing invoice - this should match what's in the database
      const invoiceNumber = order.invoice;
      
      if (!invoiceNumber) {
        console.error('[OrdersTable] ERROR - Order has no invoice number:', order);
        toast.error('Order is missing invoice number. Please refresh and try again.');
        return;
      }
      
      // Prepare payload for Steadfast
      const payload = {
        invoice: invoiceNumber,
        recipient_name: order.name,
        recipient_phone: order.phone,
        recipient_address: order.address,
        cod_amount: order.total_amount || 0,
        item_description: order.item_description,
        note: order.order_notes,
        recipient_email: order.email || '',
        alternative_phone: order.alternative_phone || '',
        // Add other required fields as needed
      };
      
      // DEBUG: Log the order data and payload being sent
      console.log('[OrdersTable] DEBUG - Sending to Steadfast:', {
        orderId: order.id,
        orderIdType: typeof order.id,
        storeId,
        storeIdType: typeof storeId,
        order: {
          id: order.id,
          name: order.name,
          invoice: order.invoice,
          store_id: order.store_id
        },
        payload: { ...payload, id: order.id }
      });
      
      try {
        const res = await fetch(API_ROUTES.COURIER.STEADFAST(storeId), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ...payload, id: order.id }), // Always send order id
        });
        const result = await res.json();
        
        // DEBUG: Log the response
        console.log('[OrdersTable] DEBUG - Steadfast response:', result);
        
        if (result.success && result.data?.consignment?.consignment_id) {
          // Optimistically update the order in the local state
          const updatedOrders = orders.map(o =>
            o.id === order.id
              ? {
                  ...o,
                  steadfast_consignment_id: result.data.consignment.consignment_id.toString(),
                  steadfast_status: result.data.consignment.status || 'created',
                  steadfast_tracking_code: result.data.consignment.tracking_code || null,
                  invoice: result.data.consignment.invoice || o.invoice,
                }
              : o
          );
          toast.success(`Order placed with Steadfast. Consignment ID: ${result.data.consignment.consignment_id}`);
          // Update the orders state directly for instant UI feedback
          mutate({
            orders: updatedOrders,
            total,
            page: currentPage,
            limit: itemsPerPage,
          }, false);
        } else {
          toast.error(result.error || 'Failed to place order with Steadfast');
        }
      } catch (e) {
        toast.error('Network error placing order with Steadfast');
      }
    } else if (newStatus === 'pathao') {
      setEditingStatus(null);
      // Implement Pathao logic if needed
      toast.success('Pathao selected (not implemented)');
    } else {
      setEditingStatus(null);
    }
  };

  const handleExistingIdSubmit = (orderId: number) => {
    if (existingIdInput.trim()) {
      console.log(`Existing ID submitted for order ${orderId}: ${existingIdInput}`);
      setShowExistingIdInput(null);
      setExistingIdInput('');
      // Here you would typically update the order with the existing ID
      toast.success(`Existing ID added for order #${orderId}`);
    }
  };

  const getStatusDisplay = (order: OrderEntity) => {
    // If courier is assigned, show courier status
    if (order.steadfast_consignment_id) {
      return { 
        status: order.steadfast_status || 'created', 
        courier: 'steadfast',
        consignmentId: order.steadfast_consignment_id,
        trackingCode: order.steadfast_tracking_code
      };
    }
    if (order.pathao_consignment_id) {
      return { 
        status: order.pathao_status || 'created', 
        courier: 'pathao',
        consignmentId: order.pathao_consignment_id,
        trackingCode: order.pathao_tracking_code
      };
    }
    
    // If no courier assigned, show order status
    return { 
      status: order.order_status || 'processing', 
      courier: null,
      consignmentId: null,
      trackingCode: null
    };
  };

  const openTimelineSheet = async (order: OrderEntity, type: 'steadfast' | 'pathao') => {
    setSheetOrder(order);
    setSheetConsignmentType(type);
    setTimelineSheetOpen(true);
    setLoading(true);
    
    try {
      const consignmentId = type === 'steadfast' ? order.steadfast_consignment_id : order.pathao_consignment_id;
      const trackingCode = type === 'steadfast' ? order.steadfast_tracking_code : order.pathao_tracking_code;
      
      if (!consignmentId && !trackingCode) {
        toast.error('No consignment ID or tracking code found');
        setLoading(false);
        setHasAttemptedFetch(true);
        return;
      }

      // Currently only Steadfast tracking is implemented
      if (type === 'pathao') {
        toast.error('Pathao tracking is not yet implemented');
        setLoading(false);
        setHasAttemptedFetch(true);
        return;
      }

      // Only set hasAttemptedFetch when we actually start fetching
      setHasAttemptedFetch(true);

      const data = await fetchWithProgress(
        async () => {
          let res;
          
          // Prefer tracking code over consignment ID for better data
          if (trackingCode) {
            console.log('[OrdersTable] Using tracking code:', trackingCode);
            res = await fetch(API_ROUTES.COURIER.TRACK_BY_CODE(storeId, trackingCode));
          } else if (consignmentId) {
            console.log('[OrdersTable] Using consignment ID:', consignmentId);
            res = await fetch(API_ROUTES.COURIER.STEADFAST_STATUS_BY_CID(storeId, consignmentId));
          } else {
            throw new Error('No tracking information available');
          }
          
          const data = await res.json();
          console.log('[OrdersTable] Tracking API response:', data);
          
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Failed to fetch tracking data');
          }

          return data;
        },
        {
          onStart: () => {
            // toast.loading('Fetching tracking data...');
          },
          onComplete: () => {
            toast.dismiss();
          },
          onError: (error) => {
            // Only show error if sheet is still open
            if (timelineSheetOpen) {
              toast.error(error.message);
            }
          }
        }
      );

      // Handle different response formats
      let trackingInfo;
      if (trackingCode) {
        // New tracking route returns the data directly in the expected format
        trackingInfo = data.data;
      } else {
        // Old consignment route returns an array, take the first element
        trackingInfo = data.data && data.data[0] ? data.data[0] : data.data;
      }
      
      console.log('[OrdersTable] Processed tracking info:', trackingInfo);
      console.log('[OrdersTable] timelineSheetOpen:', timelineSheetOpen);
      
      // Set tracking data
      setTrackingData(trackingInfo);
    } catch (error) {
      console.error('Tracking error:', error);
      // Error handling is done in fetchWithProgress
    } finally {
      // Always reset loading state
      setLoading(false);
    }
  };

  const closeSheet = () => {
    setTimelineSheetOpen(false);
    setAddConsignmentSheetOpen(false);
    setSheetOrder(null);
    setSheetConsignmentType(null);
    setExistingConsignmentId('');
    setTrackingData(null);
    setLoading(false); // Reset loading state when closing
    setHasAttemptedFetch(false); // Reset fetch attempt state when closing
  };

  const handleExistingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetOrder || !sheetConsignmentType) return;
    setLoading(true);
    try {
      if (sheetConsignmentType === 'steadfast') {
        const res = await fetch(API_ROUTES.COURIER.STEADFAST_STATUS_BY_CID(sheetOrder.store_id, existingConsignmentId));
        const data = await res.json();
        if (!res.ok || !data.success) {
          toast.error(data.error || 'Failed to fetch consignment status');
          setLoading(false);
          return;
        }
        if (data.data?.invoice !== sheetOrder.invoice) {
          toast.error('Invoice ID does not match. Please check the consignment ID.');
          setLoading(false);
          return;
        }
        // Update order (simulate, or call your update endpoint here)
        toast.success('Consignment verified and order updated!');
        closeSheet();
      } else {
        toast.success('Pathao consignment logic not implemented.');
        closeSheet();
      }
    } catch (err) {
      toast.error('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const openAddConsignmentSheet = (order: OrderEntity, type: 'steadfast' | 'pathao') => {
    setSheetOrder(order);
    setSheetConsignmentType(type);
    setAddConsignmentSheetOpen(true);
  };

  // Define columns for the orders table
  const columns: ColumnDef<OrderEntity>[] = [
    {
      accessorKey: "name",
      header: "Customer",
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between w-full">
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button variant="link" className="text-foreground w-fit px-0 text-left h-auto p-0">
                  {row.original.name || 'Unnamed Customer'}
                </Button>
              </HoverCardTrigger>
              <HoverCardContent className="w-80">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <IconMail className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{row.original.name || 'Unnamed Customer'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IconPhone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{row.original.phone}</span>
                    <button
                      onClick={() => copyToClipboard(row.original.phone)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      Copy
                    </button>
                  </div>
                  {row.original.alternative_phone && (
                    <div className="flex items-center gap-2">
                      <IconPhone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Alt: {row.original.alternative_phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <IconMail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{row.original.email || 'No email'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <IconMapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="flex flex-col gap-1">
                      <span className="text-sm">{row.original.address || 'No address'}</span>
                      <span className="text-xs text-muted-foreground">{row.original.district || 'No district'}</span>
                    </div>
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>
            <button
              className="p-2"
              onClick={() => { setSelectedOrder(row.original); setModalOpen(true); }}
              aria-label="View details"
            >
              <IconEye className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          {/* On mobile, show status below customer info */}
          <div className="block lg:hidden mt-1">
            <div className="flex items-center gap-2">
              {(() => {
                const order = row.original;
                const statusInfo = getStatusDisplay(order);
                const isEditing = editingStatus === order.id;
                const isShowingInput = showExistingIdInput === order.id;

                if (isShowingInput) {
                  return (
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Enter existing ID"
                        value={existingIdInput}
                        onChange={(e) => setExistingIdInput(e.target.value)}
                        className="h-8 w-24"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleExistingIdSubmit(order.id);
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        onClick={() => handleExistingIdSubmit(order.id)}
                        className="h-8 px-2"
                      >
                        Add
                      </Button>
                    </div>
                  );
                }

                if (statusInfo.courier) {
                  return (
                    <div className="flex items-center gap-2">
                      <Badge 
                        style={{ 
                          backgroundColor: statusInfo.courier === 'steadfast' ? 'green' : statusInfo.courier === 'pathao' ? 'red' : undefined, 
                          color: 'white',
                          cursor: 'pointer'
                        }}
                        onClick={() => {
                          if (statusInfo.courier) {
                            openTimelineSheet(order, statusInfo.courier as 'steadfast' | 'pathao');
                          }
                        }}
                        className="hover:opacity-80 transition-opacity"
                      >
                        {statusInfo.status}
                      </Badge>
                    </div>
                  );
                }

                if (isEditing) {
                  return (
                    <div className="flex items-center gap-2">
                      <Select onValueChange={(value) => handleStatusChange(order.id, value)}>
                        <SelectTrigger className="h-8 w-32">
                          <SelectValue placeholder="Select courier" />
                        </SelectTrigger>
                        <SelectContent>
                          {isSteadfastActive && <SelectItem value="steadfast">Steadfast</SelectItem>}
                          {isPathaoActive && <SelectItem value="pathao">Pathao</SelectItem>}
                          <SelectItem value="existing_id">Existing ID</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingStatus(null)}
                        className="h-8 px-2"
                      >
                        Cancel
                      </Button>
                    </div>
                  );
                }

                return (
                  <div className="flex items-center gap-2">
                    <Badge 
                      style={{ 
                        backgroundColor: statusInfo.courier === 'steadfast' ? 'green' : statusInfo.courier === 'pathao' ? 'red' : undefined, 
                        color: 'white',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        if (statusInfo.courier) {
                          openTimelineSheet(order, statusInfo.courier as 'steadfast' | 'pathao');
                        }
                      }}
                      className="hover:opacity-80 transition-opacity"
                    >
                      {statusInfo.status}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingStatus(order.id)}
                      className="h-6 px-2 text-xs"
                    >
                      Select
                    </Button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      ),
      enableHiding: false,
      meta: { className: "" },
    },
    {
      accessorKey: "item_description",
      header: "Details",
      cell: ({ row }) => (
        <div className="flex items-start gap-2">
          <IconPackage className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="text-sm">{row.original.item_description || 'No description'}</span>
            {row.original.order_notes && (
              <span className="text-xs text-muted-foreground italic">&quot;{row.original.order_notes}&quot;</span>
            )}
          </div>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "total_amount",
      header: "Total Amount",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm font-medium">
          <span>৳{row.original.total_amount || 0}</span>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "order_status",
      header: "Status",
      cell: ({ row }) => {
        const order = row.original;
        const statusInfo = getStatusDisplay(order);
        const isEditing = editingStatus === order.id;
        const isShowingInput = showExistingIdInput === order.id;

        const hasCourier = statusInfo.courier !== null;

        if (hasCourier) {
          return (
            <Badge 
              style={{ 
                backgroundColor: statusInfo.courier === 'steadfast' ? 'green' : statusInfo.courier === 'pathao' ? 'red' : undefined, 
                color: 'white',
                cursor: 'pointer'
              }}
              onClick={() => {
                if (statusInfo.courier) {
                  openTimelineSheet(order, statusInfo.courier as 'steadfast' | 'pathao');
                }
              }}
              className="hover:opacity-80 transition-opacity"
            >
              {statusInfo.status.replace('_', ' ')}
            </Badge>
          );
        }

        return (
          <Select
            value={''}
            onValueChange={value => {
              if (value === 'steadfast') handleStatusChange(order.id, 'steadfast');
              else if (value === 'pathao') handleStatusChange(order.id, 'pathao');
              else if (value === 'existing_steadfast') openAddConsignmentSheet(order, 'steadfast');
              else if (value === 'existing_pathao') openAddConsignmentSheet(order, 'pathao');
            }}
          >
            <SelectTrigger className="w-full max-w-[160px]">
              <SelectValue placeholder={statusInfo.status.replace('_', ' ')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="steadfast">Send to Steadfast</SelectItem>
              <SelectItem value="existing_steadfast">Existing Steadfast</SelectItem>
              <SelectItem value="pathao">Send to Pathao</SelectItem>
              <SelectItem value="existing_pathao">Existing Pathao</SelectItem>
            </SelectContent>
          </Select>
        );
      },
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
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
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
  ];

  const handleRowClick = (row: OrderEntity) => {
    console.log('Row clicked:', row);
    // You can navigate to order details page if needed
    // router.push(`/orders/${row.id}`);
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
          <SelectItem value="id_asc">Order ID Low to High</SelectItem>
          <SelectItem value="id_desc">Order ID High to Low</SelectItem>
          <SelectItem value="date_asc">Date Oldest first</SelectItem>
          <SelectItem value="district_asc">District A-Z</SelectItem>
          <SelectItem value="district_desc">District Z-A</SelectItem>
          <SelectItem value="status_asc">Status A-Z</SelectItem>
          <SelectItem value="status_desc">Status Z-A</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  const rightContent = (table: Table<OrderEntity>) => (
    <div className="relative w-full sm:w-auto">
      <IconSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search orders..."
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        className="h-9 pl-10 h-11 rounded-lg outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
      />
    </div>
  );

  return (
    <>
      <DataTable 
        data={orders || []}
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
          actions: [
            {
              label: "Edit",
              onClick: (row) => {
                toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                  loading: `Editing order #${row.id}`,
                  success: "Order updated successfully",
                  error: "Failed to update order",
                });
              },
            },
            {
              label: "View Details",
              onClick: (row) => {
                setSelectedOrder(row);
                setModalOpen(true);
              },
            },
            {
              label: "Delete",
              onClick: async (row) => {
                if (!row.id) {
                  toast.error("Cannot delete order: ID not found");
                  return;
                }
                
                console.log('[OrdersTable] Individual delete - Order ID:', row.id);
                
                // Show confirmation dialog
                const confirmed = window.confirm(`Are you sure you want to delete order #${row.id}? This action cannot be undone.`);
                if (!confirmed) {
                  return;
                }

                try {
                  toast.loading(`Deleting order #${row.id}...`);
                  
                  console.log('[OrdersTable] Individual delete - Making API request to:', API_ROUTES.ORDERS.BY_ID(storeId, row.id));
                  
                  const res = await fetch(API_ROUTES.ORDERS.BY_ID(storeId, row.id), {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include'
                  });

                  const result = await res.json();
                  
                  console.log('[OrdersTable] Individual delete - API response:', result);
                  
                  if (result.success) {
                    toast.success("Order deleted successfully");
                    // Refresh the data
                    mutate();
                  } else {
                    toast.error(result.error || "Failed to delete order");
                  }
                } catch (error) {
                  console.error('Delete order error:', error);
                  toast.error("Failed to delete order. Please try again.");
                }
              },
              variant: "destructive",
            },
          ],
        }}
        onRowSelectionChange={React.useCallback((selectedRows: OrderEntity[]) => {
          setSelectedRows(selectedRows);
        }, [])}
        onRowClick={handleRowClick}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              {selectedOrder && (
                <div className="space-y-2 mt-2 text-sm">
                  <div><span className="font-semibold">Order ID:</span> #{selectedOrder.id}</div>
                  <div><span className="font-semibold">Status:</span> {selectedOrder.order_status}</div>
                  <div><span className="font-semibold">Customer:</span> {selectedOrder.name}</div>
                  <div><span className="font-semibold">Email:</span> {selectedOrder.email || 'N/A'}</div>
                  <div><span className="font-semibold">Phone:</span> {selectedOrder.phone}</div>
                  <div><span className="font-semibold">Alternative Phone:</span> {selectedOrder.alternative_phone || 'N/A'}</div>
                  <div><span className="font-semibold">Address:</span> {selectedOrder.address || 'N/A'}</div>
                  <div><span className="font-semibold">District:</span> {selectedOrder.district || 'N/A'}</div>
                  <div><span className="font-semibold">Items:</span> {selectedOrder.item_description || 'N/A'}</div>
                  <div><span className="font-semibold">Created:</span> {selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleDateString() : 'N/A'}</div>
                  {/* Add more fields as needed */}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
      <Sheet open={timelineSheetOpen} onOpenChange={closeSheet}>
        <SheetContent side="right" className="max-w-md w-full bg-gray-50 overflow-auto">
          <SheetHeader>
            <SheetTitle className="mt-8">
              {sheetConsignmentType === 'steadfast' ? 'Steadfast' : 'Pathao'} Tracking Details
            </SheetTitle>
            <SheetDescription>
              Track your order delivery status and timeline.
            </SheetDescription>
          </SheetHeader>
          <div className="border-b my-4" />
          
          <div className="space-y-4">
            {loading ? (
              <TrackingDetailsSkeleton />
            ) : trackingData ? (
              <div className="space-y-6">
                {/* Order Summary */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-2 border-b border-gray-200">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <IconPackage className="h-4 w-4 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">Order Summary</h3>
                  </div>
                  <div className="grid grid-cols-1 gap-0">
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500 font-medium">Customer</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {trackingData?.cus_name || trackingData?.[0]?.cus_name || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500 font-medium">Phone</span>
                      <a 
                        href={`tel:${trackingData?.cus_phone || trackingData?.[0]?.cus_phone || ''}`} 
                        className="text-sm font-semibold text-gray-900 underline hover:text-[#205A52] cursor-pointer"
                      >
                        {trackingData?.cus_phone || trackingData?.[0]?.cus_phone || 'N/A'}
                      </a>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500 font-medium">COD Amount</span>
                      <span className="text-sm font-bold text-green-600">
                        ৳{trackingData?.cod_amount || trackingData?.[0]?.cod_amount || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500 font-medium">Consignment ID</span>
                      <span className="text-sm font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded">
                        {trackingData?.id || sheetOrder?.steadfast_consignment_id || sheetOrder?.pathao_consignment_id || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500 font-medium">Tracking ID</span>
                      <span className="text-sm font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        {trackingData?.track_id || trackingData?.[0]?.track_id || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500 font-medium">Invoice</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {trackingData?.invoice || trackingData?.[0]?.invoice || 'N/A'}
                      </span>
                    </div>
                    {(trackingData?.rider || trackingData?.[0]?.rider) && (
                      <div className="flex justify-between items-center py-2 border-b border-gray-50">
                        <span className="text-sm text-gray-500 font-medium">Rider</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {(trackingData?.rider || trackingData?.[0]?.rider)?.name} (
                          <a 
                            href={`tel:${(trackingData?.rider || trackingData?.[0]?.rider)?.phone}`} 
                            className="underline hover:text-[#205A52] cursor-pointer"
                          >
                            {(trackingData?.rider || trackingData?.[0]?.rider)?.phone}
                          </a>
                          )
                        </span>
                      </div>
                    )}
                    {(trackingData?.currenthub || trackingData?.[0]?.currenthub) && (
                      <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-gray-500 font-medium">Current Hub</span>
                        <span className="text-sm font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded">
                          {(trackingData?.currenthub || trackingData?.[0]?.currenthub)?.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery Address */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-2 border-b border-gray-200">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <IconMapPin className="h-4 w-4 text-green-600" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">Delivery Address</h3>
                  </div>
                  <div>
                    <div className="bg-gradient-to-r from-[#205A52]/20 to-[#205A52]/5 p-4 rounded-lg border-l-4 border-[#205A52]">
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {trackingData?.cus_address || trackingData?.[0]?.cus_address || 'No address available'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Status Timeline */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-2 border-b border-gray-200">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <IconTruck className="h-4 w-4 text-orange-600" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">Delivery Timeline</h3>
                  </div>
                  <div>
                    <div className="space-y-0">
                      {(() => {
                        // Handle different response formats:
                        // 1. Array format [consignmentDetails, events] from tracking code API
                        // 2. Object format with events property from consignment ID API
                        let events = [];
                        
                        if (Array.isArray(trackingData)) {
                          // Format: [consignmentDetails, events]
                          events = trackingData.length > 1 ? trackingData[1] : [];
                        } else if (trackingData?.events) {
                          // Format: { events: [...] }
                          events = trackingData.events;
                        }
                        
                        if (events && events.length > 0) {
                          return (
                            <div className="relative">
                              {/* Continuous vertical line - stops at last item */}
                              <div className="absolute left-2 top-2 w-0.5 bg-gradient-to-b from-gray-300 to-gray-100" 
                                   style={{ height: `${(events.length - 1) * 96 + 8}px` }}></div>
                              
                              {/* Timeline events */}
                              <div className="space-y-0">
                                {events.map((event: any, index: number) => (
                                  <div key={event.id} className="relative flex items-start gap-4 pb-6">
                                    {/* Timeline dot */}
                                    <div className={`relative w-4 h-4 rounded-full border-2 z-10 ${
                                      index === 0 
                                        ? 'bg-[#03a24a] border-[#03a24a] timeline-dot-glow' 
                                        : 'bg-white border-gray-300'
                                    }`} />
                                    
                                    {/* Event content */}
                                    <div className="flex-1 min-h-[40px]">
                                      <div className="flex items-center gap-2 mb-2">
                                        <span className={`text-sm font-medium ${
                                          index === 0 ? 'text-[#205A52]' : 'text-gray-700'
                                        }`}>
                                          {event.text}
                                        </span>
                                        {index === 0 && (
                                          <Badge className="text-xs bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
                                            Latest
                                          </Badge>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                                        <IconClock className="h-3 w-3" />
                                        <span>{new Date(event.created_at).toLocaleString()}</span>
                                      </div>
                                      {event.deliveryman && (
                                        <div className="mt-2 p-2 bg-blue-50 rounded-lg border border-blue-100">
                                          <div className="text-xs text-blue-700 font-medium">
                                            Deliveryman: {event.deliveryman.name}
                                          </div>
                                          <div className="text-xs text-blue-600">
                                            Phone: <a 
                                              href={`tel:${event.deliveryman.phone}`} 
                                              className="underline hover:text-[#205A52] cursor-pointer"
                                            >
                                              {event.deliveryman.phone}
                                            </a>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <div className="text-center py-8">
                              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <IconClock className="h-8 w-8 text-gray-400" />
                              </div>
                              <p className="text-gray-500 font-medium">No tracking events available</p>
                              <p className="text-sm text-gray-400 mt-1">Check back later for updates</p>
                            </div>
                          );
                        }
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            ) : hasAttemptedFetch ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <IconX className="h-10 w-10 text-red-400" />
                </div>
                <p className="text-red-600 font-semibold text-lg mb-2">Unable to fetch tracking data</p>
                <div className="bg-red-50 rounded-lg p-4 mt-4 text-left">
                  <p className="text-sm font-medium text-red-700 mb-2">This could be due to:</p>
                  <ul className="text-sm text-red-600 space-y-1">
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                      Invalid API credentials
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                      Consignment ID not found
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                      Network connectivity issues
                    </li>
                  </ul>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Please check your store settings or contact support
                </p>
              </div>
            ) : null}
            
            {/* Close button */}
            <div className="flex justify-end mt-8 pt-4 border-t border-gray-200">
              <SheetClose asChild>
                <Button variant="outline" onClick={closeSheet} className="px-6">
                  Close
                </Button>
              </SheetClose>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      
      {/* Add Consignment Sheet */}
      <Sheet open={addConsignmentSheetOpen} onOpenChange={closeSheet}>
        <SheetContent side="right" className="max-w-md w-full bg-gray-50">
          <SheetHeader>
            <SheetTitle className="mt-8">
              Add Existing {sheetConsignmentType === 'steadfast' ? 'Steadfast' : 'Pathao'} Consignment
            </SheetTitle>
            <SheetDescription>
              Enter the consignment ID for this order.
            </SheetDescription>
          </SheetHeader>
          <div className="border-b my-4" />
          
          <form
            className="flex flex-col gap-3 mt-2"
            onSubmit={handleExistingSubmit}
          >
            <Label className="text-sm font-medium mb-1" htmlFor="consignment-id-input">
              {sheetConsignmentType === 'steadfast' ? 'Steadfast Consignment ID' : 'Pathao Consignment ID'}
            </Label>
            <Input
              id="consignment-id-input"
              placeholder={sheetConsignmentType === 'steadfast' ? 'Enter Steadfast Consignment ID' : 'Enter Pathao Consignment ID'}
              value={existingConsignmentId}
              onChange={e => setExistingConsignmentId(e.target.value)}
              autoFocus
              disabled={loading}
            />
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-2">
              <SheetClose asChild>
                <Button variant="outline" disabled={loading} onClick={closeSheet}>Cancel</Button>
              </SheetClose>
              <Button variant="default" disabled={loading} type="submit">
                {loading ? 'Verifying...' : 'Submit'}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}

export default OrdersTable