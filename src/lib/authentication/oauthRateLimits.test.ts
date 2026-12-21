import { describe, expect, it } from 'vitest';
import {
  buildRateLimitsPatch,
  oauthRateLimitsSchema,
} from '@/lib/authentication/oauthRateLimits';
import {
  OAUTH_RATE_LIMIT_KEYS,
  type OAuthRateLimits,
} from '@/lib/models/OAuth';

const limits = Object.fromEntries(
  OAUTH_RATE_LIMIT_KEYS.map(key => [
    key,
    { maxRequests: 100, resetInterval: 900 },
  ])
) as OAuthRateLimits;

describe('buildRateLimitsPatch', () => {
  it('sends only the limits that changed', () => {
    const values = {
      ...limits,
      token: { maxRequests: 5, resetInterval: 900 },
    };
    expect(buildRateLimitsPatch(values, limits)).toEqual({
      token: { maxRequests: 5, resetInterval: 900 },
    });
  });

  it('is empty when nothing changed', () => {
    expect(buildRateLimitsPatch(limits, limits)).toEqual({});
  });
});

describe('oauthRateLimitsSchema', () => {
  it('accepts the backend bounds', () => {
    const edge = {
      ...limits,
      token: { maxRequests: 100000, resetInterval: 86400 },
      revoke: { maxRequests: 1, resetInterval: 1 },
    };
    expect(oauthRateLimitsSchema.safeParse(edge).success).toBe(true);
  });

  it.each([
    { maxRequests: 0, resetInterval: 900 },
    { maxRequests: 100001, resetInterval: 900 },
    { maxRequests: 10, resetInterval: 0 },
    { maxRequests: 10, resetInterval: 86401 },
    { maxRequests: 1.5, resetInterval: 900 },
  ])('rejects %o', token => {
    expect(oauthRateLimitsSchema.safeParse({ ...limits, token }).success).toBe(
      false
    );
  });
});
