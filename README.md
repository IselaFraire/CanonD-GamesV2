# Canon-D Games — Sistema de Reservas Pump It Up Phoenix

Aplicación web frontend para la reserva privada de cabinas **Pump It Up Phoenix** en **Canon-D Games** (Zacatecas, México). Diseñada con estética cyberpunk, **reservas rápidas sin creación de cuenta para jugadores (Teléfono + PIN de 4 dígitos)** y **panel administrativo protegido**.

---

## Tecnologías Principales

- **UI y Rutas:** React 19, TypeScript estricto, React Router v7, Tailwind CSS v4, `lucide-react`.
- **Estado y Formularios:** Zustand, React Hook Form + Zod.
- **Backend Serverless (listo para conectar):** Firebase Modular SDK (`Auth`, `Cloud Firestore`, `Cloud Functions`, `Firebase Hosting`).
- **Calidad y Empaquetado:** Vite 8 (Rolldown + Code Splitting), ESLint 10, Vitest + React Testing Library.

---

## Arquitectura Modular

```text
src/
├── components/
│   ├── admin/          # Tablas, filtros, bloqueos y edición de reglamento
│   ├── auth/           # ProtectedRoute y UserBadge (solo Admin)
│   ├── booking/        # Cabina, duración, días de semana, horarios, formulario y barra de resumen
│   ├── home/           # Introducción guiada en 3 pasos, ubicación y horario de atención
│   ├── info/           # Tarjeta del reglamento oficial del local
│   ├── layout/         # Navbar, MobileMenu, Footer, PrivacyNoticeModal y ScrollToTop
│   └── ui/             # ToastContainer, ConfirmModal, ErrorBoundary, DataTable, LoadingOverlay
├── config/             # Configuración de horarios, auth y firebaseConfig (lazy + emuladores)
├── features/           # Módulos cohesivos (admin, auth, booking, rules, schedule-viewer)
├── hooks/              # useAutoRefreshBookings, useBodyScrollLock, useCurrentTime
├── pages/              # Home, Horarios, Reservaciones, MiTurno, AdminLogin (lazy), AdminDashboard (lazy), NotFound
├── schemas/            # Esquemas de validación Zod (reservas, búsqueda por PIN, login admin)
├── services/           # Contratos I*Service, implementaciones Mock y servicios Firebase
├── store/              # Stores Zustand (bookingStore, authStore, rulesStore, uiStore)
└── utils/              # Utilidades de fechas (DD/MM/YYYY), Google Calendar y hash SHA-256
```

### Selector de Proveedor de Datos (`VITE_DATA_PROVIDER`)

Toda interacción de red está desacoplada detrás de `IAuthService`, `IBookingService` e `IRulesService`:

- **`mock` (por defecto):** Persistencia local en `localStorage` con validación anti-colisión de horarios, ideal para desarrollo local rápido y ejecución determinista en Vitest.
- **`firebase`:** Conecta perezosamente (`lazy`) con **Firebase Auth**, **Cloud Firestore** y **Cloud Functions (`httpsCallable`)**, soportando también **Firebase Emulator Suite** (`VITE_USE_FIREBASE_EMULATORS=true`).

---

## Reglas de Negocio

1. **Ventana de reserva:** Lunes a Sábado exclusivamente dentro de la semana en curso (Domingos y semanas futuras permanecen inhabilitados).
2. **Horario operativo:** Bloques de 30 minutos desde `14:30` hasta `22:00` hrs (`2:30 PM - 10:00 PM`), con duraciones seleccionables de **30, 60, 90 o 120 minutos**.
3. **Gestión sin cuenta (Jugador):** Al reservar se ingresa _Nickname_, _Teléfono/WhatsApp (10 dígitos)_, _Correo opcional_ y un **PIN de 4 dígitos**. Con Teléfono + PIN el jugador consulta o cancela sus turnos.
4. **Política de cancelación:** Los jugadores pueden cancelar hasta **un día antes** de la fecha reservada; el Administrador puede liberar cualquier turno o bloquear bloques por mantenimiento en cualquier momento.
5. **Formato de fechas:** Todas las fechas visibles y resúmenes emplean formato `DD/MM/YYYY`.

---

## Seguridad y Contratos de Firebase (Fase Backend)

### Colecciones en Cloud Firestore (protegidas por `firestore.rules`)

| Colección | Lectura | Escritura | Propósito |
| :--- | :--- | :--- | :--- |
| `bookings_public/{id}` | Pública | Admin / Cloud Functions | Horarios ocupados sanitizados (**nunca incluye `phone` ni `cancellationPin`**). |
| `bookings/{id}` | Solo Admin | Admin / Cloud Functions | Registro completo de la reserva (contacto y hash del PIN). |
| `blocked_slots/{id}` | Pública | Solo Admin | Bloqueos de mantenimiento por cabina, fecha y bloque horario. |
| `rules/{id}` | Pública | Solo Admin | Normas del reglamento oficial ordenadas por `order` / `id`. |
| `admins/{uid}` | Propio `uid` | Consola / Admin SDK | Autorización administrativa alternativa si no se usa Custom Claim `admin: true`. |

### Contratos Esperados de las 3 Cloud Functions (`httpsCallable`)

1. **`createBooking`**
   - **Entrada:** `BookingSlot` (con `bookedBy.phone` y `cancellationPin`).
   - **Lógica transaccional esperada:** Validar horario hábil y ausencia de colisiones en `bookings_public` y `blocked_slots`; guardar documento completo (con PIN hasheado) en `bookings/{id}` y versión sanitizada (sin `phone` ni `cancellationPin`) en `bookings_public/{id}`. Si hay choque de horario, lanzar `HttpsError("already-exists", "...")`.
   - **Salida:** `{ booking: BookingSlot }`.

2. **`lookupBookingsByPhoneAndPin`**
   - **Entrada:** `{ phone: string; pin: string }`.
   - **Lógica esperada:** Consultar reservas activas cuyo teléfono coincida y verificar el hash del PIN de 4 dígitos.
   - **Salida:** `{ bookings: BookingSlot[] }`.

3. **`cancelBookingWithPin`**
   - **Entrada:** `{ bookingId: string; pin: string }`.
   - **Lógica esperada:** Verificar que el PIN coincida y que la fecha cumpla la anticipación mínima (estrictamente posterior al día actual en zona horaria local); eliminar en transacción `bookings/{bookingId}` y `bookings_public/{bookingId}`.
   - **Salida:** `{ success: boolean; message: string }`.

---

## Configuración Local y Variables de Entorno

1. Instalar dependencias:
   ```powershell
   npm install
   ```
2. Copiar `.env.example` a `.env` y configurar según el modo deseado:
   ```ini
   VITE_DATA_PROVIDER=mock
   VITE_USE_FIREBASE_EMULATORS=false
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   VITE_FIREBASE_FUNCTIONS_REGION=us-central1
   ```
3. Comandos disponibles:
   ```powershell
   npm run dev        # Servidor de desarrollo con HMR
   npm run test:run   # Ejecución completa de pruebas unitarias y de componentes (Vitest)
   npm run lint       # Revisión estática con ESLint
   npm run build      # Chequeo de tipos TypeScript + empaquetado de producción en dist/
   npm run preview    # Previsualización local del build de producción
   ```

---

## Despliegue en GitHub Pages (Modo Demo / Mock)

El proyecto incluye despliegue continuo mediante **GitHub Actions** (`.github/workflows/deploy.yml`), detección automática de la subruta del repositorio (`VITE_BASE_PATH`) y redirección SPA (`public/404.html`) para soportar recargas directas en `/horarios`, `/reservaciones`, `/mi-turno` o `/admin`.

1. En el repositorio de GitHub, ve a **Settings → Pages** y en **Build and deployment → Source** selecciona **GitHub Actions**.
2. Sube los cambios a la rama `main`:
   ```powershell
   git add .
   git commit -m "chore: preparar proyecto para GitHub Pages"
   git push origin main
   ```
3. Al hacer `push` a `main`, el workflow ejecuta ESLint y Vitest, compila en modo `mock` y publica el sitio en `https://iselafraire.github.io/CanonD-GamesV2/`.

> **Nota:** Por defecto el workflow compila en modo `mock` (las reservas se guardan en el `localStorage` de cada navegador y no descarga el SDK de Firebase). Si más adelante deseas conectar Firebase en GitHub Pages, basta con definir `VITE_DATA_PROVIDER=firebase` y las variables `VITE_FIREBASE_*` (con `VITE_FIREBASE_API_KEY` en *Secrets*) dentro de **Settings → Secrets and variables → Actions**.

---

## Despliegue en Firebase Hosting

1. Instalar Firebase CLI e iniciar sesión:
   ```powershell
   npm install -g firebase-tools
   firebase login
   ```
2. Copiar `.firebaserc.example` a `.firebaserc` y colocar el ID real de tu proyecto Firebase.
3. Configurar `VITE_DATA_PROVIDER=firebase` y las credenciales web de Firebase en `.env`.
4. Generar el build optimizado y desplegar:
   ```powershell
   npm run build
   firebase deploy --only firestore:rules,hosting
   ```
