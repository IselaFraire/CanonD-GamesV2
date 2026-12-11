import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { DEFAULT_PAGE_SIZE_OPTIONS } from "../../utils/paginationUtils";
import type { PaginationItem } from "../../utils/paginationUtils";

export interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  pageSize: number;
  pageSizeOptions?: readonly number[];
  visiblePages: PaginationItem[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  itemLabel?: string;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  pageSize,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  visiblePages,
  onPageChange,
  onPageSizeChange,
  itemLabel = "registros",
}) => {
  return (
    <div className="border-t border-white/10 bg-surface-elevated/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
      {/* Selector de cantidad por página */}
      <div className="flex items-center gap-2">
        <span className="text-zinc-400 font-semibold">Mostrar:</span>
        <div
          role="group"
          aria-label="Registros por página"
          className="inline-flex items-center rounded-lg bg-surface-base/75 border border-white/10 p-0.5"
        >
          {pageSizeOptions.map((size) => {
            const isActive = pageSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => onPageSizeChange(size)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-neon-pink/20 text-neon-pink border border-neon-pink/50 shadow-[0_0_8px_rgba(255,42,119,0.25)]"
                    : "text-zinc-400 hover:text-white border border-transparent"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resumen de registros + Controles de navegación de páginas */}
      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-x-4 sm:gap-x-6 gap-y-2">
        <span className="text-zinc-400 font-semibold whitespace-nowrap">
          <strong className="text-white">
            {totalItems === 0 ? 0 : startIndex + 1}–{endIndex}
          </strong>{" "}
          de <strong className="text-white">{totalItems}</strong>{" "}
          <span className="hidden sm:inline">{itemLabel}</span>
        </span>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
              title="Primera página"
              aria-label="Primera página"
              className="h-8 w-8 rounded-lg bg-surface-base/75 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:border-white/30 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              title="Página anterior"
              aria-label="Página anterior"
              className="h-8 w-8 rounded-lg bg-surface-base/75 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:border-white/30 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Indicador compacto en móvil */}
          <span className="sm:hidden text-zinc-300 font-bold px-2 whitespace-nowrap">
            Pág. <span className="text-neon-pink">{currentPage}</span> /{" "}
            {totalPages}
          </span>

          {/* Números de página en escritorio/tablet */}
          <div className="hidden sm:flex items-center gap-1">
            {visiblePages.map((item) => {
              if (typeof item !== "number") {
                return (
                  <span
                    key={item}
                    className="px-1.5 text-zinc-500 font-bold select-none"
                  >
                    …
                  </span>
                );
              }
              const isCurrent = item === currentPage;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`min-w-8 h-8 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-neon-pink/20 border-neon-pink text-neon-pink shadow-[0_0_10px_rgba(255,42,119,0.3)]"
                      : "bg-surface-base/75 border-white/10 text-zinc-300 hover:text-white hover:border-white/30"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              title="Página siguiente"
              aria-label="Página siguiente"
              className="h-8 w-8 rounded-lg bg-surface-base/75 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:border-white/30 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages}
              title="Última página"
              aria-label="Última página"
              className="h-8 w-8 rounded-lg bg-surface-base/75 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:border-white/30 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
