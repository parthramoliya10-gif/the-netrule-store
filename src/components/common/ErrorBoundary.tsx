import React from 'react';
import { Link } from 'react-router-dom';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F9F4] text-[#2E5126] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-white border border-[#2E5126]/10 rounded-xl p-8 text-center">
            <h1 className="font-display text-3xl font-semibold mb-3">Something Went Unexpectedly</h1>
            <p className="text-sm text-[#53654D] mb-6">
              We encountered an unexpected display error. Please refresh or return to the homepage.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 text-sm font-medium bg-[#2E5126] text-[#F7F9F4] rounded-lg hover:bg-[#4e3623] transition-colors"
              >
                Refresh Page
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false })}
                className="px-5 py-2.5 text-sm font-medium border border-[#2E5126]/20 text-[#2E5126] rounded-lg hover:bg-[#F7F9F4] transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
