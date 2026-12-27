import { expect, it } from 'vitest';
import { boundaryErrorMessage } from '@/lib/utils/boundary-error-message';

it('replaces the message that React hides in production', () => {
  const error = new Error(
    'Minified React error #441; visit https://react.dev/errors/441 for the full message or use the non-minified dev environment for full errors and additional helpful warnings.'
  );
  expect(boundaryErrorMessage(error)).toMatch(/could not be loaded/);
  expect(boundaryErrorMessage(error, 'No model')).toBe('No model');
});

it('keeps the message of other errors', () => {
  expect(boundaryErrorMessage(new Error('Model not found'), 'No model')).toBe(
    'Model not found'
  );
  expect(boundaryErrorMessage(new Error(''), 'No model')).toBe('No model');
});
