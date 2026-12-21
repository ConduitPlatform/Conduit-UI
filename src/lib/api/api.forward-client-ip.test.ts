import { beforeEach, describe, expect, it, vi } from 'vitest';

const cookieStore = vi.hoisted(() => ({
  get: vi.fn(),
}));
const headerStore = vi.hoisted(() => ({
  get: vi.fn<(name: string) => string | null>(),
}));

vi.mock('next/headers', () => ({
  cookies: async () => cookieStore,
  headers: async () => headerStore,
}));
vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  RedirectType: { replace: 'replace' },
}));
vi.mock('@/lib/logic/EnvManager', () => ({
  _getEnv: async () => ({
    name: 'Local',
    baseUrl: 'http://conduit-core.test',
    masterKey: 'master-key',
  }),
}));

import { getApiClient } from '@/lib/api/api';

beforeEach(() => {
  vi.clearAllMocks();
  cookieStore.get.mockReturnValue(undefined);
  headerStore.get.mockReturnValue(null);
});

describe('getApiClient client IP forwarding', () => {
  it('forwards incoming client IP headers on POST /login', async () => {
    headerStore.get.mockImplementation(name => {
      if (name === 'x-forwarded-for') return '203.0.113.10, 10.0.0.1';
      if (name === 'cf-connecting-ip') return '203.0.113.10';
      if (name === 'x-real-ip') return '203.0.113.10';
      return null;
    });

    const client = await getApiClient('Local');
    let forwarded: Record<string, unknown> | undefined;
    client.defaults.adapter = async config => {
      forwarded = {
        'x-forwarded-for': config.headers.get('x-forwarded-for'),
        'cf-connecting-ip': config.headers.get('cf-connecting-ip'),
        'x-real-ip': config.headers.get('x-real-ip'),
      };
      return {
        data: { token: 'token' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    await client.post('/login', { username: 'admin', password: 'secret' });

    expect(forwarded).toEqual({
      'x-forwarded-for': '203.0.113.10, 10.0.0.1',
      'cf-connecting-ip': '203.0.113.10',
      'x-real-ip': '203.0.113.10',
    });
  });

  it('does not send empty client IP headers', async () => {
    const client = await getApiClient('Local');
    let hasForwardedFor = true;
    client.defaults.adapter = async config => {
      hasForwardedFor = config.headers.has('x-forwarded-for');
      return {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    await client.get('/admins/me');

    expect(hasForwardedFor).toBe(false);
  });
});
