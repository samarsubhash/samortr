import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "./Button";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[notely-ui] Unhandled render error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)]">
          <div className="widget-card max-w-md w-full p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold">Something went wrong</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              An unexpected interface error occurred. Reload to safely continue.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => window.location.reload()}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reload Samortr
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
