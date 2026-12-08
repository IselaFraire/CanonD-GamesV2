import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Restablece automáticamente el scroll al inicio de la ventana
 * cada vez que cambia la ruta o se vuelve a pulsar un enlace de navegación
 * (respetando anclas con hash como #schedule).
 */
export const ScrollToTop: React.FC = () => {
  const { pathname, key, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [pathname, key, hash]);

  return null;
};
