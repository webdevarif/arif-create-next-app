import useSWR from 'swr';
import { ProductData } from '@/types/productTypes';
import { useState, useEffect } from 'react';

interface ProductSearchResult {
    products: ProductData[];
    total: number;
}

const fetcher = async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Failed to fetch products' }));
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }
    return response.json();
};

/**
 * A hook to search for products within a specific store.
 * It includes debouncing for the search input to prevent excessive API calls.
 * @param storeId The ID of the store to search in.
 * @param initialSearchQuery An optional initial search query.
 * @param loadInitial Whether to load products on initial mount (default: false).
 * @returns An object with the products, loading state, error state, and search query handlers.
 */
export const useProduct = (storeId: number | null, initialSearchQuery: string = '', loadInitial: boolean = false) => {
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

    // Construct the SWR key. It will be null if storeId is missing.
    // It fetches if the query is valid OR if initial loading is requested.
    const hasValidQuery = debouncedQuery.trim().length > 0;
    const shouldFetch = storeId !== null && (hasValidQuery || loadInitial);
    
    // According to WordPressAPI.md, an empty query will fetch all products, which is perfect for initial load.
    const searchKey = shouldFetch
        ? `/api/stores/${storeId}/products?q=${encodeURIComponent(debouncedQuery)}`
        : null;

    const { data, error, isLoading } = useSWR<ProductSearchResult>(
        searchKey,
        fetcher,
        {
            keepPreviousData: true, // Show stale data while new data is loading
        }
    );

    return {
        products: data?.products || [],
        total: data?.total || 0,
        isLoading,
        error,
        searchQuery,
        setSearchQuery,
    };
};
