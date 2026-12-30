import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught ErrorBoundary error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070203] text-[#EFE4CE] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#110608] border border-[#7C1524] p-6 space-y-4 text-center">
            <h1 className="font-serif text-2xl text-[#EFE4CE]">
              Տեղի է ունեցել տեխնիկական սխալ
            </h1>
            <p className="text-sm text-[#B8ACA0] leading-relaxed">
              Խնդրում ենք թարմացնել էջը կամ կրկին փորձել։
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] text-sm font-medium cursor-pointer"
            >
              Թարմացնել էջը
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
