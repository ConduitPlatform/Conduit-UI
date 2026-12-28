/**
 * Text for an error boundary. In production React replaces the message of an error from the server
 * with "Minified React error #441; visit ...", which helps nobody: the cause is in the server log.
 */
export function boundaryErrorMessage(
  error: Error,
  fallback = 'The page could not be loaded. The server log of Conduit UI has the details.'
): string {
  if (!error.message || error.message.startsWith('Minified React error')) {
    return fallback;
  }
  return error.message;
}
