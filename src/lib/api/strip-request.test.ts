// @vitest-environment node
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { inspect } from 'node:util';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';

const baseUrl = vi.hoisted(() => ({ current: '' }));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === 'LocalAccessToken' ? { value: 'admin-token' } : undefined,
  }),
  headers: async () => ({ get: () => null }),
}));
vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  RedirectType: { replace: 'replace' },
}));
vi.mock('@/lib/logic/EnvManager', () => ({
  _getEnv: async () => ({
    name: 'Local',
    baseUrl: baseUrl.current,
    masterKey: 'the-master-key',
    lokiUrl: baseUrl.current.replace('//', '//loki:loki-password@'),
  }),
}));

import { getApiClient } from '@/lib/api/api';
import { getLokiClient } from '@/lib/loki';
import { instantQuery } from '@/lib/prometheus/client';

const SECRETS =
  /the-master-key|admin-token|typed-password|prom-password|loki-password/;
const inspectAll = (value: unknown) =>
  inspect(value, { depth: null, showHidden: true });

let server: Server;

beforeAll(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server = createServer((_req, res) => {
    res.writeHead(412, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Email is not configured' }));
  });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  baseUrl.current = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
  vi.restoreAllMocks();
});

it('rejects a failed admin API request with the response, without the request', async () => {
  const client = await getApiClient('Local');
  const error = await client
    .post('/login', { username: 'admin', password: 'typed-password' })
    .catch((e: unknown) => e);

  expect(error).toMatchObject({
    isAxiosError: true,
    response: { status: 412, data: { message: 'Email is not configured' } },
  });
  expect(inspectAll(error)).not.toMatch(SECRETS);
});

it('rejects an unreachable admin API without the request', async () => {
  const client = await getApiClient('Local');
  const error = await client
    .post(
      'http://127.0.0.1:1/login',
      { password: 'typed-password' },
      { proxy: false }
    )
    .catch((e: unknown) => e);

  expect(error).toMatchObject({ isAxiosError: true, code: 'ECONNREFUSED' });
  expect(inspectAll(error)).not.toMatch(SECRETS);
});

it('rejects a failed Prometheus request without its credentials', async () => {
  const error = await instantQuery(
    {
      baseUrl: baseUrl.current,
      username: 'prom',
      password: 'prom-password',
    },
    'up'
  ).catch((e: unknown) => e);

  expect(error).toMatchObject({ response: { status: 412 } });
  expect(inspectAll(error)).not.toMatch(SECRETS);
  expect(inspectAll(error)).not.toContain(
    Buffer.from('prom:prom-password').toString('base64')
  );
});

it('rejects a failed Loki request without the credentials of its URL', async () => {
  const client = await getLokiClient('Local');
  const error = await client
    .get('/loki/api/v1/label/level/values')
    .catch((e: unknown) => e);

  expect(error).toMatchObject({ response: { status: 412 } });
  expect(inspectAll(error)).not.toMatch(SECRETS);
  expect(inspectAll(error)).not.toContain(
    Buffer.from('loki:loki-password').toString('base64')
  );
});
