import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Navbar } from "./components/layout/Navbar";
import { MobileMenu } from "./components/layout/MobileMenu";
import { Footer } from "./components/layout/Footer";
import { ScrollToTop } from "./components/layout/ScrollToTop";
import { ProtectedRoute } from "./features/auth";
import { LoadingOverlay } from "./components/ui/LoadingOverlay";
import { ToastContainer } from "./components/ui/ToastContainer";
import { ConfirmModal } from "./components/ui/ConfirmModal";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { BackgroundCanvas } from "./components/backgrounds";
import { useAutoRefreshBookings } from "./hooks/useAutoRefreshBookings";
import { Home } from "./pages/Home";
import { Horarios } from "./pages/Horarios";
import { MiTurno } from "./pages/MiTurno";
import { Reservaciones } from "./pages/Reservaciones";
import { NotFound } from "./pages/NotFound";
import "./index.css";

const AdminLogin = lazy(() =>
  import("./pages/AdminLogin").then((module) => ({
    default: module.AdminLogin,
  })),
);

const AdminDashboard = lazy(() =>
  import("./pages/AdminDashboard").then((module) => ({
    default: module.AdminDashboard,
  })),
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-neon-cyan">
    <Loader2 className="w-8 h-8 animate-spin" />
    <span className="text-xs font-mono uppercase tracking-widest text-zinc-400">
      Cargando módulo...
    </span>
  </div>
);

export const App: React.FC = () => {
  useAutoRefreshBookings();

  return (
    <ErrorBoundary>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col text-white bg-transparent relative pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
          <BackgroundCanvas />
          <Navbar />
          <main className="flex-1 relative z-10">
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/horarios" element={<Horarios />} />
                <Route path="/reservaciones" element={<Reservaciones />} />
                <Route path="/mi-turno" element={<MiTurno />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <div className="relative z-10">
            <Footer />
          </div>
          <MobileMenu />
          <ToastContainer />
          <ConfirmModal />
          <LoadingOverlay />
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
