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
  authorize: { label: 'Authorize', description: '/authorize' },
  resume: { label: 'Resume', description: '/resume after login' },
  token: { label: 'Token', description: '/token' },
  userinfo: { label: 'User info', description: '/userinfo' },
  revoke: { label: 'Revoke', description: '/revoke' },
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

const limit = z.object({
  maxRequests: z
    .number({ error: 'Enter a number' })
    .int('Enter a whole number')
    .min(1, 'At least 1')
    .max(100000, 'At most 100000'),
  resetInterval: z
    .number({ error: 'Enter seconds' })
    .int('Enter a whole number of seconds')
    .min(1, 'At least 1 second')
    .max(86400, 'At most 86400 seconds'),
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
