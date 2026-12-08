export const DEFAULT_PAGE_SIZE_OPTIONS = [20, 50, 100] as const;

export type PaginationItem = number | "ellipsis-start" | "ellipsis-end";

export interface PaginationMeta<T> {
  paginatedItems: T[];
  totalItems: number;
  totalPages: number;
  safeCurrentPage: number;
  startIndex: number;
  endIndex: number;
  visiblePages: PaginationItem[];
}

/**
 * Calcula los números de página visibles junto con indicadores de elipsis.
 */
export function getVisiblePages(
  current: number,
  total: number,
): PaginationItem[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, "ellipsis-end", total];
  }
  if (current >= total - 2) {
    return [1, "ellipsis-start", total - 3, total - 2, total - 1, total];
  }
  return [
    1,
    "ellipsis-start",
    current - 1,
    current,
    current + 1,
    "ellipsis-end",
    total,
  ];
}

/**
 * Obtiene el subconjunto paginado de elementos y los metadatos de rango.
 */
export function getPaginationSlice<T>(
  items: T[],
  currentPage: number,
  pageSize: number,
): PaginationMeta<T> {
  const totalItems = items.length;
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * safePageSize;
  const endIndex = Math.min(startIndex + safePageSize, totalItems);
  const paginatedItems = items.slice(startIndex, endIndex);
  const visiblePages = getVisiblePages(safeCurrentPage, totalPages);

  return {
    paginatedItems,
    totalItems,
    totalPages,
    safeCurrentPage,
    startIndex,
    endIndex,
    visiblePages,
  };
}
