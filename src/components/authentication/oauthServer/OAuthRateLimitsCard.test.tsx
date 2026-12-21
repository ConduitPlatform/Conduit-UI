import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  OAUTH_RATE_LIMIT_KEYS,
  type OAuthRateLimits,
} from '@/lib/models/OAuth';

vi.mock('@/lib/hooks/use-toast', () => ({ toast: vi.fn() }));

import { OAuthRateLimitsCard } from '@/components/authentication/oauthServer/OAuthRateLimitsCard';

const limits = Object.fromEntries(
  OAUTH_RATE_LIMIT_KEYS.map(key => [
    key,
    { maxRequests: 100, resetInterval: 900 },
  ])
) as OAuthRateLimits;

afterEach(cleanup);

describe('OAuthRateLimitsCard', () => {
  it('saves only the edited limit', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<OAuthRateLimitsCard limits={limits} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText('Token max requests'), {
      target: { value: '5' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save rate limits' }));
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        token: { maxRequests: 5, resetInterval: 900 },
      })
    );
  });

  it('blocks a window over one day', async () => {
    const onSave = vi.fn();
    render(<OAuthRateLimitsCard limits={limits} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText('Revoke window in seconds'), {
      target: { value: '90000' },
    });
    fireEvent.submit(
      screen.getByRole('button', { name: 'Save rate limits' }).closest('form')!
    );
    expect(await screen.findByText('At most 86400 seconds')).toBeVisible();
    expect(onSave).not.toHaveBeenCalled();
  });
});
