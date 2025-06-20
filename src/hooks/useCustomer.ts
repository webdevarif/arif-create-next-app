import useSWR from 'swr';
import { ApiCustomer } from '@/types/customerTypes';
import { useState, useEffect } from 'react';

interface CustomerSearchResult {
    customers: ApiCustomer[];
    total: number;
}

const fetcher = async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Failed to fetch customers' }));
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }
    return response.json();
};

/**
 * A hook to search for customers within a specific store.
 * It includes debouncing for the search input to prevent excessive API calls.
 * @param storeId The ID of the store to search in.
 * @param initialSearchQuery An optional initial search query.
 * @param loadInitial Whether to load customers on initial mount (default: false).
 * @returns An object with customers, loading state, error state, and search query handlers.
 */
export const useCustomers = (storeId: number | null, initialSearchQuery: string = '', loadInitial: boolean = false) => {
    const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
    const [debouncedQuery, setDebouncedQuery] = useState(initialSearchQuery);

    // Debounce the search query to avoid making requests on every keystroke
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedQuery(searchQuery);
        }, 300); // 300ms delay

        return () => {
            clearTimeout(handler);
        };
    }, [searchQuery]);

    // Construct the SWR key. It will be null if storeId is missing or the query is too short.
    const hasValidQuery = debouncedQuery.trim().length > 1;
    const shouldFetch = storeId !== null && (hasValidQuery || loadInitial);
    const effectiveQuery = loadInitial && !hasValidQuery ? 'a' : debouncedQuery; // Use 'a' as default for initial load
    const searchKey = shouldFetch
        ? `/api/stores/${storeId}/customers?q=${encodeURIComponent(effectiveQuery)}`
        : null;

    const { data, error, isLoading, mutate } = useSWR<CustomerSearchResult>(
        searchKey,
        fetcher,
        {
            keepPreviousData: true, // Show stale data while new data is loading
        }
    );

    return {
        customers: data?.customers || [],
        total: data?.total || 0,
        isLoading,
        error,
        searchQuery,
        setSearchQuery,
        mutate,
    };
};

/**
 * A hook to fetch customers from the local database.
 * @param storeId The ID of the store to fetch customers from.
 * @returns An object with customers, loading state, error state, and mutate function.
 */
export const useLocalCustomers = (storeId: number | null) => {
    const { data, error, isLoading, mutate } = useSWR<CustomerSearchResult>(
        storeId ? `/api/stores/${storeId}/customers/local` : null,
        fetcher,
        {
            keepPreviousData: true,
        }
    );

    return {
        customers: data?.customers || [],
        total: data?.total || 0,
        isLoading,
        error,
        mutate,
    };
};
