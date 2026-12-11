import { AxiosError, type AxiosResponse } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const client = vi.hoisted(() => ({ put: vi.fn() }));
const cookieStore = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
}));
vi.mock('@/lib/api', () => ({ getApiClient: async () => client }));
vi.mock('next/headers', () => ({ cookies: async () => cookieStore }));

import { changePassword, disableTwoFA, enableTwoFA } from '@/lib/api/settings';

const CURRENT_VALUE = 'current-value';
const NEXT_VALUE = 'next-value-1';

const failure = (status: number, conduitCode: string, message: string) =>
  new AxiosError(
    `Request failed with status code ${status}`,
    'ERR_BAD_REQUEST',
    undefined,
    undefined,
    { status, data: { status, message, conduitCode } } as AxiosResponse
  );

// Header and payload only need to decode; the signature is never verified.
const b64 = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');
const newToken = `${b64({ alg: 'HS256' })}.${b64({ exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;

beforeEach(() => {
  vi.clearAllMocks();
  cookieStore.get.mockImplementation((name: string) =>
    name === 'activeEnv' ? { value: 'Local' } : undefined
  );
});

describe('changePassword', () => {
  it('replaces the stored session token with the returned one', async () => {
    client.put.mockResolvedValueOnce({
      data: { message: 'OK', token: newToken },
    });
    const result = await changePassword(CURRENT_VALUE, NEXT_VALUE);
    expect(result).toEqual({ ok: true, data: undefined });
    expect(client.put).toHaveBeenCalledWith('/change-password', {
      oldPassword: CURRENT_VALUE,
      newPassword: NEXT_VALUE,
    });
    expect(cookieStore.set).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'LocalAccessToken', value: newToken })
    );
    expect(cookieStore.set).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'activeEnv', value: 'Local' })
    );
    expect(cookieStore.delete).toHaveBeenCalledWith(
      'LocalPasswordChangeRequired'
    );
  });

  it('returns the failure and keeps the cookies when the backend refuses', async () => {
    client.put.mockRejectedValueOnce(
      failure(403, 'ADMIN_REAUTH_FAILED', 'Re-auth failed')
    );
    expect(await changePassword(CURRENT_VALUE, NEXT_VALUE)).toEqual({
      ok: false,
      code: 'ADMIN_REAUTH_FAILED',
      message: 'Re-auth failed',
      status: 403,
    });
    expect(cookieStore.set).not.toHaveBeenCalled();
    expect(cookieStore.delete).not.toHaveBeenCalled();
  });
});

describe('two-factor toggles', () => {
  it('enableTwoFA sends the password and returns the QR image', async () => {
    client.put.mockResolvedValueOnce({ data: { result: 'data:image/png' } });
    expect(await enableTwoFA(CURRENT_VALUE)).toEqual({
      ok: true,
      data: 'data:image/png',
    });
    expect(client.put).toHaveBeenCalledWith('/toggle-twofa', {
      enableTwoFa: true,
      password: CURRENT_VALUE,
    });
  });

  it('disableTwoFA sends the password and code', async () => {
    client.put.mockResolvedValueOnce({ data: { message: 'OK' } });
    expect(await disableTwoFA(CURRENT_VALUE, '123456')).toEqual({
      ok: true,
      data: undefined,
    });
    expect(client.put).toHaveBeenCalledWith('/toggle-twofa', {
      enableTwoFa: false,
      password: CURRENT_VALUE,
      code: '123456',
    });
  });

  it('returns the failure when the backend refuses', async () => {
    client.put.mockRejectedValueOnce(
      failure(403, 'ADMIN_REAUTH_FAILED', 'Re-auth failed')
    );
    expect(await enableTwoFA(CURRENT_VALUE)).toMatchObject({
      ok: false,
      code: 'ADMIN_REAUTH_FAILED',
    });
  });
});
