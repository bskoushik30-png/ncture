import ErrorState from './ErrorState';

function ApiErrorState({ title = 'API error', message = 'The platform could not complete the request.', onRetry }) {
  return <ErrorState title={title} message={message} onRetry={onRetry} />;
}

export default ApiErrorState;
