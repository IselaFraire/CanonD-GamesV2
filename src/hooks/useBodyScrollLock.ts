import { useEffect } from "react";

/**
 * Hook para bloquear el scroll del body de la página cuando un modal o vista emergente está abierto.
 * En dispositivos móviles evita que el usuario mueva la página principal de fondo mientras interactúa
 * con el scroll interno del modal.
 *
 * @param isLocked Booleano que indica si el scroll debe estar bloqueado.
 */
export function useBodyScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;

    // Guardar los estilos originales del body
    const originalOverflow = document.body.style.overflow;
    const originalOverscrollBehavior = document.body.style.overscrollBehavior;

    // Bloquear scroll de la página de fondo
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";

    return () => {
      // Restaurar los estilos originales al cerrar o desmontar
      document.body.style.overflow = originalOverflow;
      document.body.style.overscrollBehavior = originalOverscrollBehavior;
    };
  }, [isLocked]);
}
