'use server';
import { getApiClient } from '@/lib/api';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { buildSessionCookieOptions } from '@/lib/api/auth/cookie-options';
import { getEnvironment } from '@/lib/logic/EnvManager';
import { passwordChangeRequiredCookie } from '@/lib/admin-auth/password-change';

const setPasswordChangeRequired = async (
  envName: string,
  required: boolean,
  token: string
) => {
  const cookieStore = await cookies();
  const name = passwordChangeRequiredCookie(envName);
  if (!required) {
    cookieStore.delete(name);
    return;
  }
  cookieStore.set({ name, ...buildSessionCookieOptions('true', token) });
};

export const adminLogin = async (
  username: string,
  password: string,
  environment: string
): Promise<{ twoFaRequired: boolean; passwordChangeRequired: boolean }> => {
  const res = await (
    await getApiClient(environment)
  ).post('/login', { username, password });
  const token = res.data.token;
  const decodedToken = jwt.decode(token) as { twoFaRequired?: boolean };
  const twoFaRequired = decodedToken?.twoFaRequired || false;
  const passwordChangeRequired = res.data.passwordChangeRequired === true;

  const envDetails = await getEnvironment(environment);
  const cookieStore = await cookies();
  cookieStore.set({
    name: `${envDetails.name}AccessToken`,
    ...buildSessionCookieOptions(token, token),
  });
  cookieStore.set({
    name: `activeEnv`,
    ...buildSessionCookieOptions(envDetails.name, token),
  });
  await setPasswordChangeRequired(
    envDetails.name,
    passwordChangeRequired,
    token
  );
  return { twoFaRequired, passwordChangeRequired };
};

export const loginSecondFactor = async (
  code: string,
  environment: string
): Promise<{ passwordChangeRequired: boolean }> => {
  const res = await (
    await getApiClient(environment)
  ).post('/verify-twofa', { code });

  const token = res.data.result;
  const envDetails = await getEnvironment(environment);
  const cookieStore = await cookies();
  const passwordChangeRequired =
    typeof res.data.passwordChangeRequired === 'boolean'
      ? res.data.passwordChangeRequired
      : cookieStore.has(passwordChangeRequiredCookie(envDetails.name));
  cookieStore.set({
    name: `${envDetails.name}AccessToken`,
    ...buildSessionCookieOptions(token, token),
  });
  cookieStore.set({
    name: `activeEnv`,
    ...buildSessionCookieOptions(envDetails.name, token),
  });
  await setPasswordChangeRequired(
    envDetails.name,
    passwordChangeRequired,
    token
  );
  return { passwordChangeRequired };
};

export const getAdmin = async () => {
  const res = await (await getApiClient()).get('/admins/me').catch(() => {
    return null;
  });
  return res ? res.data : res;
};

export const adminLogout = async () => {
  const cookieStore = await cookies();
  const activeEnv = cookieStore.get('activeEnv');
  if (!activeEnv?.value) return;
  const envDetails = await getEnvironment(activeEnv.value);
  cookieStore.delete(`${envDetails.name}AccessToken`);
  cookieStore.delete(passwordChangeRequiredCookie(envDetails.name));
  cookieStore.delete(`activeEnv`);
};

export const switchEnv = async (env: string) => {
  const envDetails = await getEnvironment(env);
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(`${envDetails.name}AccessToken`)?.value;
  cookieStore.set({
    name: `activeEnv`,
    ...buildSessionCookieOptions(envDetails.name, accessToken),
  });
};
