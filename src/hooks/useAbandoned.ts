import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { AbandonedData } from '@/types';
import { useState, useEffect, useCallback } from 'react';

interface AbandonedSearchResult {
  abandoned: AbandonedData[];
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
  total_abandoned: number;
}

const fetcher = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to fetch abandoned carts' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
  return data.data;
};

export const useAbandoned = (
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

  useEffect(() => { setCurrentPage(page); }, [page]);
  useEffect(() => { setItemsPerPage(perPage); }, [perPage]);
  useEffect(() => { setSortOption(sort); }, [sort]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const shouldFetch = storeId !== null && (debouncedQuery.trim().length > 0 || loadInitial);
  const searchKey = shouldFetch
    ? `/api/stores/${storeId}/abandoned-cart?page=${currentPage}&limit=${itemsPerPage}&search=${encodeURIComponent(debouncedQuery)}&sort=${sortOption}`
    : null;

  const { data, error, isLoading, mutate } = useSWR<AbandonedSearchResult>(
    searchKey,
    fetcher,
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  const mutateAll = useCallback(() => { mutate(undefined, { revalidate: true }); }, [mutate]);
  const changePage = useCallback((newPage: number) => { setCurrentPage(newPage); }, []);
  const changePerPage = useCallback((newPerPage: number) => { setItemsPerPage(newPerPage); setCurrentPage(1); }, []);
  const changeSort = useCallback((newSort: string) => { setSortOption(newSort); setCurrentPage(1); }, []);

  return {
    abandoned: data?.abandoned || [],
    pagination: data?.pagination || {
      current_page: 1,
      per_page: 10,
      total: 0,
      total_pages: 0,
      has_next: false,
      has_prev: false
    },
    filters: data?.filters || { query: '', sort: '' },
    total_abandoned: data?.total_abandoned || 0,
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