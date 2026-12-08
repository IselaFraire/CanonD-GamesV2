import React from "react";
import { useNavigate } from "react-router-dom";
import { FaExclamationTriangle } from "react-icons/fa";

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-[calc(100vh-16rem)] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16 overflow-hidden">
      {/* Glow de fondo decorativo estilo cyberpunk */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-neon-pink/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-neon-cyan/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full text-center">
        {/* Badge 404 */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neon-pink/40 bg-neon-pink/10 text-neon-pink text-xs font-mono font-semibold uppercase tracking-widest mb-6 shadow-[0_0_12px_rgba(255,42,119,0.3)]">
          <FaExclamationTriangle className="w-3 h-3 text-neon-pink animate-pulse" />
          <span>Error de Navegación</span>
        </div>

        {/* Glitch / Gran Número 404 */}
        <h1 className="text-7xl sm:text-9xl font-black tracking-tighter text-white uppercase select-none mb-2">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-cyan drop-shadow-[0_0_25px_rgba(255,42,119,0.4)]">
            404
          </span>
        </h1>

        <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wider text-white mb-3">
          Ruta no encontrada
        </h2>

        <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-8 max-w-md mx-auto">
          El destino al que intentas acceder no existe en el sistema o fue
          movido. Verifica la URL o regresa a las zonas seguras.
        </p>

        {/* Acciones */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-6 py-3 rounded-lg font-bold uppercase tracking-wider text-xs sm:text-sm border border-white/20 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            Regresar
          </button>
        </div>
      </div>
    </div>
  );
};
