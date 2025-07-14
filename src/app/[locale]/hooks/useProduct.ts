import useSWR from 'swr';
import { ProductData } from '@/app/[locale]/types';
import { useState, useEffect, useCallback } from 'react';
import { API_ROUTES, getProductSearchUrl } from '@/app/[locale]/lib/routes';

interface ProductSearchResult {
    products: ProductData[];
    total: number;
}

const fetcher = async (url: string): Promise<ProductSearchResult> => {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch products');
    }
    return response.json();
};

/**
 * A hook to search for products within a specific store.
 * It includes debouncing for the search input to prevent excessive API calls.
 * @param storeId The ID of the store to search in.
 * @param initialSearchQuery An optional initial search query.
 * @param loadInitial Whether to load products on initial mount (default: false).
 * @returns An object with products, loading state, error state, and search query handlers.
 */
export const useProducts = (
    storeId: number | null, 
    initialSearchQuery: string = '', 
    loadInitial: boolean = false
) => {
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

    // Construct the SWR key with all parameters
    const hasValidQuery = debouncedQuery.trim().length > 0;
    const shouldFetch = storeId !== null && (hasValidQuery || loadInitial);
    
    const searchKey = shouldFetch
        ? getProductSearchUrl(storeId, debouncedQuery)
        : null;

    const { data, error, isLoading, mutate } = useSWR<ProductSearchResult>(
        searchKey,
        fetcher,
        {
            keepPreviousData: true, // Show stale data while new data is loading
            revalidateOnFocus: false, // Don't revalidate when window gains focus
            revalidateOnReconnect: false, // Don't revalidate when reconnecting
        }
    );

    // Function to refresh all product data
    const mutateAll = useCallback(() => {
        mutate(undefined, { revalidate: true });
    }, [mutate]);

    return {
        products: data?.products || [],
        total: data?.total || 0,
        isLoading,
        error,
        searchQuery,
        setSearchQuery,
        mutate,
        mutateAll,
    };
};
