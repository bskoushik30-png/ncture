import { useEffect } from 'react';
import ErrorState from './ErrorState';

export default function NetworkErrorState({ onRetry }) {
  useEffect(() => {
    const handleOnline = () => {
      if (onRetry) {
        onRetry();
      }
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [onRetry]);

  return (
    <ErrorState
      title="Network connection lost"
      message="Check your connection and try again once you are back online."
      onRetry={onRetry}
    />
  );
}
