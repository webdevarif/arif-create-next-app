import useSWRMutation from 'swr/mutation';
import useSWR from 'swr';
import { OrderData, OrderResult } from '@/types/orderTypes';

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
  const response = await fetch(`/api/stores/${arg.storeId}/orders/create`, {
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

  return response.json();
}

export function useCreateOrder() {
  return useSWRMutation<OrderResult, Error, string, CreateOrderParams>(
    'create-order',
    createOrder
  );
}

export function useOrders(storeId: string, page: number = 1, limit: number = 20, search?: string) {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });
  
  if (search) {
    params.append('search', search);
  }

  const { data, error, isLoading, mutate } = useSWR<OrdersResponse>(
    storeId ? `/api/stores/${storeId}/orders?${params.toString()}` : null,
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