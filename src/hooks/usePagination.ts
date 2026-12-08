import { useState } from "react";
import {
  DEFAULT_PAGE_SIZE_OPTIONS,
  getPaginationSlice,
} from "../utils/paginationUtils";
import type { PaginationItem } from "../utils/paginationUtils";

export interface UsePaginationOptions {
  initialPageSize?: number;
  pageSizeOptions?: readonly number[];
}

export interface UsePaginationReturn<T> {
  paginatedItems: T[];
  pageSize: number;
  pageSizeOptions: readonly number[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  visiblePages: PaginationItem[];
  goToPage: (page: number) => void;
  setPageSize: (size: number) => void;
  resetPage: () => void;
}

/**
 * Hook reutilizable para gestionar el estado de UI de paginación.
 */
export function usePagination<T>(
  items: T[],
  options: UsePaginationOptions = {},
): UsePaginationReturn<T> {
  const {
    initialPageSize = DEFAULT_PAGE_SIZE_OPTIONS[0],
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  } = options;

  const [pageSize, setPageSizeState] = useState<number>(initialPageSize);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const {
    paginatedItems,
    totalItems,
    totalPages,
    safeCurrentPage,
    startIndex,
    endIndex,
    visiblePages,
  } = getPaginationSlice(items, currentPage, pageSize);

  const goToPage = (page: number) => {
    const nextPage = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(nextPage);
  };

  const handleSetPageSize = (size: number) => {
    setPageSizeState(size);
    setCurrentPage(1);
  };

  const resetPage = () => {
    setCurrentPage(1);
  };

  return {
    paginatedItems,
    pageSize,
    pageSizeOptions,
    currentPage: safeCurrentPage,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    visiblePages,
    goToPage,
    setPageSize: handleSetPageSize,
    resetPage,
  };
}
