import React, { useRef, useState, useEffect } from "react";
import { usePagination } from "../../hooks/usePagination";
import type { UsePaginationReturn } from "../../hooks/usePagination";
import { DEFAULT_PAGE_SIZE_OPTIONS } from "../../utils/paginationUtils";
import { TablePagination } from "./TablePagination";

export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  width?: string;
  align?: "left" | "center" | "right";
  headerClassName?: string;
  cellClassName?: string;
  render: (row: T, index: number) => React.ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  maxHeightClassName?: string;
  minTableWidthClassName?: string;
  wrapperClassName?: string;
  enablePagination?: boolean;
  initialPageSize?: number;
  pageSizeOptions?: readonly number[];
  paginationItemLabel?: string;
  pagination?: UsePaginationReturn<T>;
}

const ALIGN_CLASSES: Record<
  NonNullable<DataTableColumn<unknown>["align"]>,
  string
> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage = "No se encontraron registros.",
  maxHeightClassName = "max-h-[300px]",
  minTableWidthClassName = "min-w-[640px]",
  wrapperClassName = "border-t border-white/10 overflow-hidden rounded-b-2xl",
  enablePagination = true,
  initialPageSize = DEFAULT_PAGE_SIZE_OPTIONS[0],
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  paginationItemLabel = "registros",
  pagination: externalPagination,
}: DataTableProps<T>) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollbarOffset, setScrollbarOffset] = useState(0);

  const internalPagination = usePagination(data, {
    initialPageSize,
    pageSizeOptions,
  });

  const activePagination = externalPagination ?? internalPagination;
  const rowsToRender = enablePagination
    ? activePagination.paginatedItems
    : data;

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const updateScrollbarOffset = () => {
      const width = el.offsetWidth - el.clientWidth;
      setScrollbarOffset((prev) => (prev === width ? prev : width));
    };

    const observer = new ResizeObserver(updateScrollbarOffset);
    observer.observe(el);
    if (el.firstElementChild) {
      observer.observe(el.firstElementChild);
    }

    return () => observer.disconnect();
  }, [rowsToRender.length]);

  const handlePageChange = (page: number) => {
    activePagination.goToPage(page);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePageSizeChange = (size: number) => {
    activePagination.setPageSize(size);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className={wrapperClassName}>
      {data.length === 0 ? (
        <div className="p-8 text-center text-zinc-500">
          <p className="text-sm">{emptyMessage}</p>
        </div>
      ) : (
        <>
          <div className="w-full overflow-x-auto">
            <div className={`w-full ${minTableWidthClassName}`}>
              {/* Encabezados fijos (fuera del contenedor de scroll vertical) */}
              <div
                className="bg-surface-elevated border-b border-white/10"
                style={
                  scrollbarOffset > 0
                    ? { paddingRight: `${scrollbarOffset}px` }
                    : undefined
                }
              >
                <table className="w-full table-fixed text-left text-xs">
                  <colgroup>
                    {columns.map((col) => (
                      <col
                        key={col.key}
                        style={col.width ? { width: col.width } : undefined}
                      />
                    ))}
                  </colgroup>
                  <thead>
                    <tr className="text-white font-bold uppercase text-[11px] tracking-wider">
                      {columns.map((col) => {
                        const alignClass = ALIGN_CLASSES[col.align ?? "left"];
                        return (
                          <th
                            key={col.key}
                            className={`bg-surface-elevated px-4 py-3 whitespace-nowrap ${alignClass} ${
                              col.headerClassName ?? ""
                            }`}
                          >
                            {col.header}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                </table>
              </div>

              {/* Contenido de la tabla (única sección con scroll en Y) */}
              <div
                ref={scrollContainerRef}
                className={`w-full ${maxHeightClassName} overflow-y-auto overflow-x-hidden`}
              >
                <table className="w-full table-fixed text-left text-xs">
                  <colgroup>
                    {columns.map((col) => (
                      <col
                        key={col.key}
                        style={col.width ? { width: col.width } : undefined}
                      />
                    ))}
                  </colgroup>
                  <tbody className="divide-y divide-white/5">
                    {rowsToRender.map((row, rowIdx) => {
                      const globalIndex = enablePagination
                        ? activePagination.startIndex + rowIdx
                        : rowIdx;
                      return (
                        <tr
                          key={keyExtractor(row)}
                          className="hover:bg-white/5 transition-colors group"
                        >
                          {columns.map((col) => {
                            const alignClass =
                              ALIGN_CLASSES[col.align ?? "left"];
                            const wrapClass = col.cellClassName?.includes(
                              "whitespace-",
                            )
                              ? ""
                              : "whitespace-nowrap";
                            return (
                              <td
                                key={col.key}
                                className={`px-4 py-3 ${wrapClass} ${alignClass} ${
                                  col.cellClassName ?? ""
                                }`}
                              >
                                {col.render(row, globalIndex)}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {enablePagination && (
            <TablePagination
              currentPage={activePagination.currentPage}
              totalPages={activePagination.totalPages}
              totalItems={activePagination.totalItems}
              startIndex={activePagination.startIndex}
              endIndex={activePagination.endIndex}
              pageSize={activePagination.pageSize}
              pageSizeOptions={activePagination.pageSizeOptions}
              visiblePages={activePagination.visiblePages}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              itemLabel={paginationItemLabel}
            />
          )}
        </>
      )}
    </div>
  );
}
