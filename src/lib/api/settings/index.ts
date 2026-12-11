'use server';
import { getApiClient } from '@/lib/api';
import { AdminSettings, CoreSettings } from '@/lib/models/Settings';
import { cookies } from 'next/headers';
import { buildSessionCookieOptions } from '@/lib/api/auth/cookie-options';
import { passwordChangeRequiredCookie } from '@/lib/admin-auth/password-change';
import { type ActionResult, runAction } from '@/lib/api/action-result';

export const getCoreSettings = async () => {
  const res = await (await getApiClient()).get('/config/core');
  return res.data;
};
export const getAdminSettings = async () => {
  const res = await (await getApiClient()).get('/config/admin');
  return res.data;
};

export const patchCoreSettings = async (data: CoreSettings) => {
  await (await getApiClient()).patch('/config/core', { config: { ...data } });
};

export const patchAdminSettings = async (data: AdminSettings) => {
  await (await getApiClient()).patch(`/config/admin`, { config: { ...data } });
};

export const enableTwoFA = async (
  password: string
): Promise<ActionResult<string>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).put('/toggle-twofa', { enableTwoFa: true, password });
    return res.data.result;
  });

export const disableTwoFA = async (
  password: string,
  code: string
): Promise<ActionResult<void>> =>
  runAction(async () => {
    await (
      await getApiClient()
    ).put('/toggle-twofa', { enableTwoFa: false, password, code });
  });

export const verifyQrCodeRequest = async (code: string) => {
  const res = await (await getApiClient()).post('/verify-qr-code', { code });
  return res.data;
};

// The backend invalidates the old session token, so the returned one replaces it.
export const changePassword = async (
  oldPassword: string,
  newPassword: string
): Promise<ActionResult<void>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).put(`/change-password`, {
      oldPassword: oldPassword,
      newPassword: newPassword,
    });
    const token: unknown = res.data?.token;
    const cookieStore = await cookies();
    const activeEnv = cookieStore.get('activeEnv')?.value;
    if (activeEnv) {
      if (typeof token === 'string' && token) {
        cookieStore.set({
          name: `${activeEnv}AccessToken`,
          ...buildSessionCookieOptions(token, token),
        });
        cookieStore.set({
          name: 'activeEnv',
          ...buildSessionCookieOptions(activeEnv, token),
        });
      }
      cookieStore.delete(passwordChangeRequiredCookie(activeEnv));
    }
  });
