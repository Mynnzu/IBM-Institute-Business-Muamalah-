import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const rawMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    let friendly = 'Something went wrong while loading this view.';
    if (rawMessage.includes('permission-denied') || rawMessage.includes('insufficient permissions')) {
      friendly =
        'This action requires verified InQ administrator permissions. Please sign in with an authorised account or reload the page.';
    } else if (rawMessage.includes('Quota exceeded')) {
      friendly =
        'The database daily free-tier limit has been reached and will reset tomorrow. Please try again later.';
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: unknown) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F6F7] flex items-center justify-center p-6 text-[#242F41]">
          <div className="max-w-lg w-full border border-[#CBD5E1] bg-white rounded-[4px] p-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
              InQ — Knowledge &amp; Professional Development
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#0B2545]">
              Unable to complete this request
            </h1>
            <p className="text-[15.5px] text-[#242F41]/85 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center bg-[#0B2545] hover:bg-[#182230] text-white text-sm font-semibold px-4 py-2.5 rounded-[4px]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
