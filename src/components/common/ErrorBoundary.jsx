import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[var(--radius-lg)] border border-border bg-bg-surface p-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-error-soft text-error">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-text-primary">
            Something went wrong rendering this view
          </h2>
          <p className="mt-1.5 max-w-md text-xs text-text-secondary">
            {this.state.error?.message ||
              'An unexpected UI error occurred. You can safely retry without losing stored data.'}
          </p>
          <Button
            variant="primary"
            size="sm"
            leftIcon={RotateCcw}
            onClick={this.handleReset}
            className="mt-5"
          >
            Reload section
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
