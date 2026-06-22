import { Component } from 'react';
import { Link } from 'react-router-dom';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="shell-container flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
          <h1 className="font-display text-2xl font-bold text-ink">Something went wrong</h1>
          <p className="mt-3 max-w-md text-sm text-ink-muted">
            An unexpected error occurred. Try refreshing the page or return to the shop.
          </p>
          <Link to="/" className="btn-primary mt-6">
            Back to home
          </Link>
        </div>
      );
    }

    return this.props.children;
  }
}
