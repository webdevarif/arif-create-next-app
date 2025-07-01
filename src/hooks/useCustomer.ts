import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { CustomerData, AddCustomerFormSchemaType } from '@/types/customerTypes';
import { useState, useEffect, useCallback } from 'react';

interface CustomerSearchResult {
    customers: CustomerData[];
    pagination: {
        current_page: number;
        per_page: number;
        total: number;
        total_pages: number;
        has_next: boolean;
        has_prev: boolean;
    };
    filters: {
        query: string;
        sort: string;
    };
    total_customers: number;
}

const fetcher = async (url: string) => {
    console.log('[useCustomer] Fetcher called with URL:', url);
    const response = await fetch(url);
    console.log('[useCustomer] Fetcher response status:', response.status);
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Failed to fetch customers' }));
        console.error('[useCustomer] Fetcher error:', error);
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    console.log('[useCustomer] Fetcher success data:', data);
    
    // Handle redirect response
    if (data.redirect_to_page) {
        console.log('[useCustomer] Redirect detected to page:', data.redirect_to_page);
        // Update the URL to reflect the redirected page
        const urlObj = new URL(url);
        urlObj.searchParams.set('page', data.redirect_to_page.toString());
        window.history.replaceState({}, '', urlObj.toString());
    }
    
    return data;
};

// --- Mutation Fetcher for creating a customer ---
async function addCustomer(url: string, { arg }: { arg: AddCustomerFormSchemaType }) {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to create the customer.' }));
        throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}

// --- Mutation Fetcher for deleting a customer ---
async function deleteCustomerMutation(url: string, { arg }: { arg: { customerId: number; phone: string } }) {
    const response = await fetch(`${url}/${encodeURIComponent(arg.phone)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to delete the customer.' }));
        throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}

const CUSTOMER_KEYS = {
    all: '/api/customers',
    add: '/api/customers/add',
};

/**
 * A hook to search for customers within a specific store.
 * It includes debouncing for the search input to prevent excessive API calls.
 * @param storeId The ID of the store to search in.
 * @param initialSearchQuery An optional initial search query.
 * @param loadInitial Whether to load customers on initial mount (default: false).
 * @param page Current page number (default: 1).
 * @param perPage Items per page (default: 10).
 * @param sort Sort option (default: '').
 * @returns An object with customers, loading state, error state, and search query handlers.
 */
export const useCustomers = (
    storeId: number | null, 
    initialSearchQuery: string = '', 
    loadInitial: boolean = false,
    page: number = 1,
    perPage: number = 10,
    sort: string = ''
) => {
    const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
    const [debouncedQuery, setDebouncedQuery] = useState(initialSearchQuery);
    const [currentPage, setCurrentPage] = useState(page);
    const [itemsPerPage, setItemsPerPage] = useState(perPage);
    const [sortOption, setSortOption] = useState(sort);

    // Sync internal state with external state changes
    useEffect(() => {
        setCurrentPage(page);
    }, [page]);

    useEffect(() => {
        setItemsPerPage(perPage);
    }, [perPage]);

    useEffect(() => {
        setSortOption(sort);
    }, [sort]);

    // Debounce the search query to avoid making requests on every keystroke
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedQuery(searchQuery);
            setCurrentPage(1); // Reset to first page when searching
        }, 300); // 300ms delay

        return () => {
            clearTimeout(handler);
        };
    }, [searchQuery]);

    // Construct the SWR key with all parameters
    const hasValidQuery = debouncedQuery.trim().length > 0;
    const shouldFetch = storeId !== null && (hasValidQuery || loadInitial);
    
    const searchKey = shouldFetch
        ? `/api/stores/${storeId}/customers?q=${encodeURIComponent(debouncedQuery)}&page=${currentPage}&per-page=${itemsPerPage}&sort=${sortOption}`
        : null;

    console.log('[useCustomers] Debug:', {
        storeId,
        searchQuery,
        debouncedQuery,
        hasValidQuery,
        loadInitial,
        shouldFetch,
        searchKey,
        currentPage,
        itemsPerPage,
        sortOption
    });

    const { data, error, isLoading, mutate } = useSWR<CustomerSearchResult>(
        searchKey,
        fetcher,
        {
            keepPreviousData: true, // Show stale data while new data is loading
            revalidateOnFocus: false, // Don't revalidate when window gains focus
            revalidateOnReconnect: false, // Don't revalidate when reconnecting
        }
    );

    // Function to refresh all customer data (for when a new customer is added)
    const mutateAll = useCallback(() => {
        console.log('[useCustomers] mutateAll called');
        // Force revalidation of the current key
        mutate(undefined, { revalidate: true });
    }, [mutate]);

    // Function to change page
    const changePage = useCallback((newPage: number) => {
        setCurrentPage(newPage);
    }, []);

    // Function to change items per page
    const changePerPage = useCallback((newPerPage: number) => {
        setItemsPerPage(newPerPage);
        setCurrentPage(1); // Reset to first page when changing per page
    }, []);

    // Function to change sort
    const changeSort = useCallback((newSort: string) => {
        setSortOption(newSort);
        setCurrentPage(1); // Reset to first page when changing sort
    }, []);

    return {
        customers: data?.customers || [],
        pagination: data?.pagination || {
            current_page: 1,
            per_page: 10,
            total: 0,
            total_pages: 0,
            has_next: false,
            has_prev: false
        },
        filters: data?.filters || { query: '', sort: '' },
        total_customers: data?.total_customers || 0,
        isLoading,
        error,
        searchQuery,
        setSearchQuery,
        currentPage,
        setCurrentPage: changePage,
        itemsPerPage,
        setItemsPerPage: changePerPage,
        sortOption,
        setSortOption: changeSort,
        mutate,
        mutateAll,
    };
};

/**
 * Hook for creating a customer (mutation)
 */
export const useCustomer = (storeId?: number) => {
    // Create a new customer mutation
    const { trigger: createCustomer, isMutating: isCreating, error: createError, reset: resetCreate } = useSWRMutation(
        storeId ? `/api/stores/${storeId}/customers/add` : null,
        addCustomer,
        {
            throwOnError: false,
        }
    );

    // Delete customer mutation
    const { trigger: deleteCustomer, isMutating: isDeleting, error: deleteError, reset: resetDelete } = useSWRMutation(
        storeId ? `/api/stores/${storeId}/customers` : null,
        deleteCustomerMutation,
        {
            throwOnError: false,
        }
    );

    // Mutate customers list after operations
    const { mutate: mutateCustomers } = useSWR(
        storeId ? `/api/stores/${storeId}/customers` : null, 
        fetcher
    );

    // Bulk delete customers
    const bulkDeleteCustomers = async (ids: number[]) => {
        if (!storeId) throw new Error('No storeId provided');
        const res = await fetch(`/api/stores/${storeId}/customers/bulk-actions`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids }),
        });
        const result = await res.json();
        return result;
    };

    return {
        createCustomer,
        isCreating,
        createError,
        resetCreate,
        deleteCustomer,
        isDeleting,
        deleteError,
        resetDelete,
        mutateCustomers,
        bulkDeleteCustomers,
    };
};
