# Hoja de Ruta: Versión Frontend Completa — Canon-D Games

## Estado de Avance

- [x] **Fase 1:** Pulido UX/UI, Notificaciones Globales y Limpieza de Auth _(Completada)_
- [x] **Fase 2:** Integración Frontend con Firebase (Auth + Firestore + Cloud Functions) _(Completada)_
- [x] **Fase 3:** Identidad Web, SEO, Open Graph y Aviso de Privacidad _(Completada)_
- [x] **Fase 4:** Resiliencia, Rendimiento, Despliegue en Firebase y Documentación _(Completada)_

---

## Objetivo

Llevar **Canon-D Games** desde su estado actual de prototipo local hacia una **aplicación web frontend completa, resiliente y lista para producción sobre el ecosistema Firebase** (**Firebase Hosting + Firebase Auth + Cloud Firestore + Cloud Functions**), manteniendo las **reservas rápidas sin cuenta para jugadores (Teléfono + PIN)** y acceso autenticado exclusivo para **Administración**.

```mermaid
flowchart LR
    P1["Fase 1: UX/UI, Toasts y Limpieza Auth"] --> P2["Fase 2: Capa Firebase (Auth, Firestore, Functions)"]
    P2 --> P3["Fase 3: SEO, Open Graph y Privacidad"]
    P3 --> P4["Fase 4: Resiliencia, Code Splitting y Hosting"]
```

### Arquitectura Objetivo Frontend ↔ Firebase (Fase 2)

```mermaid
flowchart TD
    UI["Componentes React + Stores Zustand"] --> Factory["Selector de Proveedor (VITE_DATA_PROVIDER)"]
    Factory -->|"mock (Dev / Vitest)"| Local["Servicios Mock (localStorage)"]
    Factory -->|"firebase (Emuladores / Prod)"| FB["Servicios Firebase SDK v10+"]
    FB --> Auth["Firebase Auth (Solo Admin)"]
    FB --> FS["Cloud Firestore (Horarios públicos, Bloqueos y Reglamento)"]
    FB --> CF["Cloud Functions httpsCallable (Crear reserva, Consultar/Cancelar con Teléfono + PIN)"]
```

> [!NOTE]
> **Diseño de seguridad clave para Teléfono + PIN:** En Firestore la disponibilidad de horarios es pública para todos los visitantes. Por ello, los datos sensibles (`phone` y `cancellationPin`) **nunca deben exponerse en lecturas públicas de Firestore**: las operaciones de crear reserva, buscar por Teléfono + PIN y cancelar turno se invocarán desde el frontend mediante **Cloud Functions (`httpsCallable`)**, mientras que Firestore servirá los horarios ocupados sanitizados, bloqueos de cabina y reglamento.

---

## Fase 1: Pulido UX/UI, Notificaciones Globales y Limpieza de Auth

- [x] Extender `src/store/uiStore.ts` con Toasts (`ToastItem`) y confirmaciones basadas en promesas (`ConfirmOptions` / `requestConfirm`).
- [x] Crear `src/components/ui/ToastContainer.tsx` (estética cyberpunk, auto-cierre, accesibilidad `role="status"` y `aria-live="polite"`).
- [x] Crear `src/components/ui/ConfirmModal.tsx` (Portal, `useBodyScrollLock`, cierre con `Escape`) e integrarlos en `src/App.tsx`.
- [x] Agregar CTAs en Hero de `src/pages/Home.tsx` ("Reservar Turno Ahora" -> `/reservaciones` y "Ver Disponibilidad Hoy" -> `#schedule`).
- [x] Crear `src/components/booking/BookingConfirmationModal.tsx` (< 150 líneas) y refactorizar `src/components/booking/BookingSummary.tsx` (resumen `DD/MM/YYYY`, copiar datos y PIN con Toast, agendar en Google Calendar).
- [x] Sustituir `alert(...)` y `window.confirm(...)` en `BookingForm.tsx`, `ManageBookingModal.tsx`, `AdminDashboard.tsx` y `AdminRulesSection.tsx`; eliminar `setTimeout(..., 700)` artificial en `BookingForm.tsx`.
- [x] Ajustar `AdminLogin.tsx` y `authConfig.ts` (botón mock solo en `import.meta.env.DEV`, `LOGIN_NETWORK_DELAY_MS = import.meta.env.DEV ? 400 : 0`).
- [x] Eliminar flujo huérfano de registro/login de jugadores (`AuthModal.tsx`, `LoginForm.tsx`, `RegisterForm.tsx`, `LoginForm.test.tsx`) y simplificar `features/auth/index.ts`, `authStore.ts`, `IAuthService.ts`, `authService.ts` y sus tests.
- [x] Añadir pruebas de `ToastContainer` y `ConfirmModal` con `uiStore`, y verificar `npm run test:run`, `npm run lint` y `npm run build`.

---

## Fase 2: Integración Frontend con Firebase (Auth + Firestore + Cloud Functions)

- [x] Instalar `firebase`, crear `.env.example`, actualizar `src/vite-env.d.ts` y `.gitignore`.
- [x] Crear `src/config/firebaseConfig.ts` (inicialización modular lazy y soporte de emuladores).
- [x] Implementar `src/services/firebase/firebaseAuthService.ts` y selector en `src/services/authService.ts`.
- [x] Implementar `src/services/firebase/firebaseBookingService.ts`, selector en `src/services/bookingService.ts` y anti-colisión local en `MockBookingService.addBooking`.
- [x] Crear `src/services/IRulesService.ts`, `src/services/rulesService.ts` y conectar `src/store/rulesStore.ts`.
- [x] Crear `src/hooks/useAutoRefreshBookings.ts` y Skeletons de carga en `MachineScheduleAccordion.tsx` y `TimeSlotGrid.tsx`.
- [x] Añadir pruebas de anti-colisión en `bookingService.test.ts` y servicio asíncrono en `rulesStore.test.ts`.

---

## Fase 3: Identidad Web, SEO, Open Graph y Aviso de Privacidad

- [x] Actualizar `index.html` (`lang="es-MX"`, título, descripción, `theme-color`, ícono, Open Graph y Twitter Card).
- [x] Actualizar `src/components/layout/Footer.tsx` (enlace directo a WhatsApp, enlace a Google Maps y Aviso de Privacidad actualizado).

---

## Fase 4: Resiliencia, Rendimiento, Despliegue en Firebase y Documentación

- [x] Crear `src/components/ui/ErrorBoundary.tsx` y `src/components/layout/ScrollToTop.tsx`.
- [x] Integrar en `src/App.tsx` (`ErrorBoundary`, `ScrollToTop`, `useAutoRefreshBookings` y `React.lazy` + `Suspense` para rutas Admin).
- [x] Crear `firebase.json`, `.firebaserc.example` y `firestore.rules`.
- [x] Documentar arquitectura, contratos de Cloud Functions, variables `.env` y guía de despliegue en `README.md`.
