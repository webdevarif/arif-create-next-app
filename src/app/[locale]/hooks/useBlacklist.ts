import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { BlacklistData, AddBlacklistSchemaType } from '@/app/[locale]/types';
import { useState, useEffect, useCallback } from 'react';
import { BlacklistService } from '@/app/[locale]/services/main';
import { getBlacklistSearchUrl } from '@/app/[locale]/lib/routes';

interface BlacklistSearchResult {
    blacklists: BlacklistData[];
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
    total_blacklists: number;
}

const fetcher = async (url: string) => {
    console.log('[useBlacklist] Fetcher called with URL:', url);
    const response = await fetch(url);
    console.log('[useBlacklist] Fetcher response status:', response.status);
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Failed to fetch blacklist' }));
        console.error('[useBlacklist] Fetcher error:', error);
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    console.log('[useBlacklist] Fetcher success data:', data);
    
    // Handle redirect response
    if (data.redirect_to_page) {
        console.log('[useBlacklist] Redirect detected to page:', data.redirect_to_page);
        // Update the URL to reflect the redirected page
        const urlObj = new URL(url);
        urlObj.searchParams.set('page', data.redirect_to_page.toString());
        window.history.replaceState({}, '', urlObj.toString());
    }
    
    return data.data;
};

// --- Mutation Fetcher for adding to blacklist ---
async function addToBlacklistFetcher(url: string, { arg }: { arg: AddBlacklistSchemaType }) {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to add to blacklist.' }));
        throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}

// --- Mutation Fetcher for removing from blacklist ---
async function removeFromBlacklistFetcher(url: string, { arg }: { arg: { phone: string } }) {
    const response = await fetch(`${url}/${encodeURIComponent(arg.phone)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to remove from blacklist.' }));
        throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}

// --- Mutation Fetcher for bulk removing from blacklist ---
async function bulkRemoveFromBlacklistFetcher(url: string, { arg }: { arg: { ids: number[] } }) {
    const response = await fetch(`${url}/bulk-actions`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to bulk remove from blacklist.' }));
        throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}

/**
 * A hook to search for blacklist entries within a specific store.
 * It includes debouncing for the search input to prevent excessive API calls.
 * @param storeId The ID of the store to search in.
 * @param initialSearchQuery An optional initial search query.
 * @param loadInitial Whether to load blacklist on initial mount (default: false).
 * @param page Current page number (default: 1).
 * @param perPage Items per page (default: 10).
 * @param sort Sort option (default: '').
 * @returns An object with blacklist entries, loading state, error state, and search query handlers.
 */
export const useBlacklists = (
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
        ? getBlacklistSearchUrl(storeId, debouncedQuery, currentPage, itemsPerPage, sortOption)
        : null;

    console.log('[useBlacklists] Debug:', {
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

    const { data, error, isLoading, mutate } = useSWR<BlacklistSearchResult>(
        searchKey,
        fetcher,
        {
            keepPreviousData: true, // Show stale data while new data is loading
            revalidateOnFocus: false, // Don't revalidate when window gains focus
            revalidateOnReconnect: false, // Don't revalidate when reconnecting
        }
    );

    // Function to refresh all blacklist data (for when a new entry is added)
    const mutateAll = useCallback(() => {
        console.log('[useBlacklists] mutateAll called');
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
        blacklists: data?.blacklists || [],
        pagination: data?.pagination || {
            current_page: 1,
            per_page: 10,
            total: 0,
            total_pages: 0,
            has_next: false,
            has_prev: false
        },
        filters: data?.filters || { query: '', sort: '' },
        total_blacklists: data?.total_blacklists || 0,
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
        mutateAll
    };
};

/**
 * A hook for blacklist mutations (add, remove, bulk operations)
 * @param storeId The ID of the store
 * @returns Object with mutation functions
 */
export const useBlacklist = (storeId?: number) => {
    const { trigger: addToBlacklistTrigger, isMutating: isAdding } = useSWRMutation(
        storeId ? `/api/stores/${storeId}/blacklist` : null,
        addToBlacklistFetcher
    );

    const { trigger: removeFromBlacklistTrigger, isMutating: isRemoving } = useSWRMutation(
        storeId ? `/api/stores/${storeId}/blacklist` : null,
        removeFromBlacklistFetcher
    );

    const { trigger: bulkRemoveTrigger, isMutating: isBulkRemoving } = useSWRMutation(
        storeId ? `/api/stores/${storeId}/blacklist` : null,
        bulkRemoveFromBlacklistFetcher
    );

    const addToBlacklist = async (data: AddBlacklistSchemaType) => {
        if (!storeId) throw new Error('Store ID is required');
        return await addToBlacklistTrigger(data);
    };

    const removeFromBlacklist = async ({ phone }: { phone: string }) => {
        if (!storeId) throw new Error('Store ID is required');
        return await removeFromBlacklistTrigger({ phone });
    };

    const bulkRemoveFromBlacklist = async (ids: number[]) => {
        if (!storeId) throw new Error('Store ID is required');
        return await bulkRemoveTrigger({ ids });
    };

    return {
        addToBlacklist,
        removeFromBlacklist,
        bulkRemoveFromBlacklist,
        isAdding,
        isRemoving,
        isBulkRemoving
    };
}; 