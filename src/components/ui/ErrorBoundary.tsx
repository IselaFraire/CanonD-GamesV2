import React from "react";
import { AlertOctagon, Home, RotateCcw } from "lucide-react";

export interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: "",
    };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        error instanceof Error
          ? error.message
          : "Se produjo un fallo inesperado en la interfaz.",
    };
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo): void {
    console.error("Error capturado por ErrorBoundary:", error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleGoHome = (): void => {
    this.setState({ hasError: false, errorMessage: "" });
    window.location.assign(import.meta.env.BASE_URL);
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-surface-base text-white flex items-center justify-center p-4">
        <div
          role="alert"
          className="relative w-full max-w-lg p-6 sm:p-8 rounded-2xl bg-surface-card/95 border border-neon-pink/60 shadow-[0_0_40px_rgba(255,51,85,0.25)] text-center space-y-5"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl border border-neon-pink/50 bg-neon-pink/10 flex items-center justify-center text-neon-pink">
            <AlertOctagon className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">
              Anomalía del <span className="text-neon-pink">Sistema</span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Ocurrió un error inesperado al renderizar la pantalla. Tus
              reservaciones guardadas permanecen intactas.
            </p>
            {this.state.errorMessage && (
              <p className="text-[11px] font-mono text-zinc-400 bg-black/60 border border-white/10 rounded-lg p-2.5 break-words">
                {this.state.errorMessage}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-neon-pink-cta hover:bg-neon-pink text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Recargar Aplicación</span>
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Ir al Inicio</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
