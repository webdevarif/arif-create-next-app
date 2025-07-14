import useSWR, { mutate } from 'swr';
import useSWRMutation from 'swr/mutation';
import { OrderData, OrderResult, CreateOrderSchemaType } from '@/app/[locale]/types';
import { API_ROUTES, getOrderSearchUrl } from '@/app/[locale]/lib/routes';

interface CreateOrderParams {
  data: Partial<OrderData>;
  storeId: number;
}

interface OrdersResponse {
  orders: any[];
  total: number;
  page: number;
  limit: number;
}

async function createOrder(url: string, { arg }: { arg: CreateOrderParams }) {
  const response = await fetch(API_ROUTES.ORDERS.BY_STORE(arg.storeId), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(arg.data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || errorData.error || 'Failed to create order');
  }

  return response.json();
}

async function fetchOrders(url: string): Promise<OrdersResponse> {
  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch orders');
  }

  const result = await response.json();
  
  // Handle the nested data structure from the API
  if (result.success && result.data) {
    return {
      orders: result.data.orders || [],
      total: result.data.total || 0,
      page: result.data.page || 1,
      limit: result.data.limit || 20,
    };
  }
  
  // Fallback to direct structure if data is not nested
  return result;
}

export function useCreateOrder() {
  return useSWRMutation<OrderResult, Error, string, CreateOrderParams>(
    'create-order',
    createOrder,
    {
      onSuccess: (data, key, config) => {
        // Invalidate all orders queries to refresh the table
        mutate((key) => {
          if (typeof key === 'string' && key.includes('/orders')) {
            return true; // This will trigger a revalidation
          }
          return false;
        });
      }
    }
  );
}

// Alias for backward compatibility
export const useAddOrder = useCreateOrder;

export function useOrders(storeId: string, page: number = 1, limit: number = 20, search?: string) {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });
  
  if (search) {
    params.append('search', search);
  }

  const { data, error, isLoading, mutate } = useSWR<OrdersResponse>(
    storeId ? getOrderSearchUrl(storeId, page, limit, search) : null,
    fetchOrders
  );

  return {
    orders: data?.orders || [],
    total: data?.total || 0,
    isLoading,
    error,
    mutate,
  };
} 