import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          id="app-error"
          className="p-4 bg-red-100 text-red-900 border border-red-300 m-4 rounded overflow-auto"
        >
          <h1 className="text-xl font-bold mb-2">Something went wrong.</h1>
          <p className="font-mono mb-2">{this.state.error?.message}</p>
          <pre className="text-xs bg-white p-2 border rounded">
            {this.state.error?.stack}
            {this.state.errorInfo?.componentStack}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}
