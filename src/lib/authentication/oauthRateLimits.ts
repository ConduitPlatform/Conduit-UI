import { z } from 'zod';
import {
  OAUTH_RATE_LIMIT_KEYS,
  type OAuthRateLimitKey,
  type OAuthRateLimits,
} from '@/lib/models/OAuth';

export const OAUTH_RATE_LIMIT_LABELS: Record<
  OAuthRateLimitKey,
  { label: string; description: string }
> = {
  authorize: { label: 'Authorize', description: 'Start of a sign-in' },
  resume: { label: 'Resume', description: 'Return from the login page' },
  token: {
    label: 'Token',
    description: 'Code and refresh token exchange',
  },
  userinfo: { label: 'User info', description: 'Profile lookups by apps' },
  revoke: { label: 'Revoke', description: 'Token revocation' },
  request: {
    label: 'Login requests',
    description: 'Reading and completing a login request',
  },
  connectionInit: {
    label: 'Connection sign-in',
    description: 'Starting a Conduit OAuth connection login',
  },
  connectionCallback: {
    label: 'Connection callback',
    description: 'Returning from a Conduit OAuth connection',
  },
};

export const OAUTH_RATE_LIMIT_MAX_REQUESTS = 100000;
export const OAUTH_RATE_LIMIT_MAX_INTERVAL = 86400;

const limit = z.object({
  maxRequests: z
    .number({ error: 'Enter a number' })
    .int('Enter a whole number')
    .min(1, 'At least 1')
    .max(
      OAUTH_RATE_LIMIT_MAX_REQUESTS,
      `At most ${OAUTH_RATE_LIMIT_MAX_REQUESTS}`
    ),
  resetInterval: z
    .number({ error: 'Enter seconds' })
    .int('Enter a whole number of seconds')
    .min(1, 'At least 1 second')
    .max(
      OAUTH_RATE_LIMIT_MAX_INTERVAL,
      `At most ${OAUTH_RATE_LIMIT_MAX_INTERVAL} seconds`
    ),
});

export const oauthRateLimitsSchema = z.object(
  Object.fromEntries(OAUTH_RATE_LIMIT_KEYS.map(key => [key, limit])) as Record<
    OAuthRateLimitKey,
    typeof limit
  >
);

/** Only the limits that differ from `saved`; the backend merges partial patches. */
export function buildRateLimitsPatch(
  values: OAuthRateLimits,
  saved: OAuthRateLimits
): Partial<OAuthRateLimits> {
  return Object.fromEntries(
    OAUTH_RATE_LIMIT_KEYS.filter(
      key =>
        values[key].maxRequests !== saved[key].maxRequests ||
        values[key].resetInterval !== saved[key].resetInterval
    ).map(key => [key, values[key]])
  );
}
