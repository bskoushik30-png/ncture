import React from 'react';
import GlobalErrorFallback from './GlobalErrorFallback';

export default class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.resetErrorBoundary = this.resetErrorBoundary.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Global error boundary caught an error', error, errorInfo);
  }

  resetErrorBoundary() {
    this.setState({ error: null });
  }

  render() {
    const { error } = this.state;

    if (error) {
      return <GlobalErrorFallback error={error} resetErrorBoundary={this.resetErrorBoundary} />;
    }

    return this.props.children;
  }
}
