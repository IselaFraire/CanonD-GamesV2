﻿import React, { useState, useEffect } from "react";
import { Ban, ShieldAlert, ChevronRight, ChevronLeft } from "lucide-react";
import { useRulesStore } from "../../store/rulesStore";

export const RulesCard: React.FC = () => {
  const { rules } = useRulesStore();
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(6);

  useEffect(() => {
    const handleResize = () => {
      // En pantalla pequeña (< 640px) limitamos a 4 items, en pantallas >= sm limitamos a 6 items
      if (window.innerWidth < 640) {
        setItemsPerPage(4);
      } else {
        setItemsPerPage(6);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const totalPages = Math.max(1, Math.ceil(rules.length / itemsPerPage));
  const validPage = Math.min(currentPage, Math.max(0, totalPages - 1));
  const startIndex = validPage * itemsPerPage;
  const visibleRules = rules.slice(startIndex, startIndex + itemsPerPage);

  const handleNext = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages);
  };

  const handlePrev = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm border border-white/20 rounded-lg p-5 relative flex flex-col justify-between">
      <div>
        {/* Encabezado */}
        <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2 ">
            <ShieldAlert className="w-6 h-6 text-neon-pink shrink-0 mt-0.5" />
            <h3 className="font-black text-neon-pink ">
              Reglamento obligatorio aplicado a cada reservación
            </h3>
          </div>
          {totalPages > 1 && (
            <span className="text-[11px] font-mono text-slate-400 shrink-0 ml-2">
              {validPage + 1}/{totalPages}
            </span>
          )}
        </div>

        {/* Contenedor principal con lista y botón a la derecha */}
        <div className="relative">
          {rules.length === 0 ? (
            <div className="py-8 text-center text-zinc-400 text-xs">
              No hay reglas registradas actualmente.
            </div>
          ) : (
            <ul className="space-y-3 pr-8 sm:pr-10 min-h-[165px]">
              {visibleRules.map((rule) => (
                <li
                  key={rule.id}
                  className="text-xs leading-relaxed flex items-start gap-2"
                >
                  <Ban className="w-4 h-4 text-neon-pink shrink-0 mt-0.5" />
                  <span className="font-bold text-slate-200">
                    {rule.description}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* Botón en medio del contenedor a la derecha */}
          {totalPages > 1 && rules.length > 0 && (
            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col gap-1 z-10">
              <button
                type="button"
                onClick={handleNext}
                className="p-1.5 sm:p-1.5 rounded-full bg-neutral-900/90 border border-neon-pink/40 text-neon-pink hover:bg-gray-900 hover:text-neon-pink hover:border-neon-pink shadow-md hover:shadow-neon-pink/40 transition-all duration-200 active:scale-90"
                title="Siguientes reglas"
                aria-label="Ver siguientes reglas"
              >
                <ChevronRight className="w-4 h-4 sm:w-3 sm:h-3" />
              </button>
              {validPage > 0 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-1.5 sm:p-1.5 rounded-full bg-neutral-900/90 border border-white/20 text-slate-300 hover:text-white hover:border-white/40 shadow-md transition-all duration-200 active:scale-90"
                  title="Anteriores reglas"
                  aria-label="Ver reglas anteriores"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-3 sm:h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
