import { beforeEach, describe, expect, it, vi } from 'vitest';

const client = vi.hoisted(() => ({
  get: vi.fn(),
  delete: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
}));
vi.mock('@/lib/api', () => ({ getApiClient: async () => client }));

import {
  resetOAuthIssuer,
  rotateOidcSigningKeys,
} from '@/lib/api/authentication/oauth';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('resetOAuthIssuer', () => {
  const data = {
    issuer: 'https://c.test/oidc',
    previousIssuer: '',
    revokedGrants: 2,
  };

  it('posts to the global path', async () => {
    client.post.mockResolvedValueOnce({ data });
    expect(await resetOAuthIssuer(null)).toEqual({ ok: true, data });
    expect(client.post).toHaveBeenCalledWith(
      '/authentication/oauth-server/reset-issuer'
    );
  });

  it('posts to the realm path', async () => {
    client.post.mockResolvedValueOnce({ data });
    await resetOAuthIssuer('t1');
    expect(client.post).toHaveBeenCalledWith(
      '/authentication/realms/t1/oauth-server/reset-issuer'
    );
  });
});

describe('rotateOidcSigningKeys', () => {
  it('sends force along', async () => {
    client.post.mockResolvedValueOnce({
      data: { kid: 'b', previousKid: 'a' },
    });
    await rotateOidcSigningKeys(true);
    expect(client.post).toHaveBeenCalledWith(
      '/authentication/oauth-server/signing-keys/rotate',
      { force: true }
    );
  });
});
