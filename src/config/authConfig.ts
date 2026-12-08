/**
 * Configuración centralizada de tiempos del módulo de autenticación administrativa.
 */
export const AUTH_CONFIG = {
  /**
   * Latencia de red simulada para iniciar sesión en modo mock (en milisegundos).
   * En entorno de desarrollo usa 400ms; en producción o pruebas es 0ms.
   */
  LOGIN_NETWORK_DELAY_MS: import.meta.env.DEV ? 400 : 0,
};
