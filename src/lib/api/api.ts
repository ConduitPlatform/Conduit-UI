'use server';
import axios from 'axios';
import { cookies } from 'next/headers';
import {
  applyClientIpHeaders,
  readIncomingClientIpHeaders,
} from '@/lib/api/forward-client-ip';
import { stripRequest } from '@/lib/api/strip-request';
import { _getEnv } from '@/lib/logic/EnvManager';
import { redirect, RedirectType } from 'next/navigation';
import {
  CHANGE_PASSWORD_PATH,
  isPasswordChangeRequiredError,
  PASSWORD_CHANGE_REQUIRED_PARAM,
} from '@/lib/admin-auth/password-change';

export const getApiClient = async (env?: string) => {
  const envCookie = (await cookies()).get('activeEnv');
  const envDetails = await _getEnv(env ?? envCookie?.value ?? 'Local');

  const axiosInstance = axios.create({
    baseURL: envDetails.baseUrl,
    withCredentials: true,
    timeout: 50000, // request timeout in milliseconds
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      masterkey: envDetails.masterKey,
    },
  });
  axiosInstance.interceptors.request.use(
    async config => {
      applyClientIpHeaders(config, await readIncomingClientIpHeaders());
      if (config.headers.Authorization) return config;
      const accessToken = (await cookies()).get(
        `${envDetails.name}AccessToken`
      );
      if (!accessToken) return config;
      config.headers.Authorization = `Bearer ${accessToken.value}`;
      return config;
    },
    error => {
      return Promise.reject(error);
    }
  );
  axiosInstance.interceptors.response.use(
    response => {
      return response;
    },
    async error => {
      const { response, config } = error;
      const url = config?.url ?? '';
      const isAuthAttempt = url === '/login' || url === '/verify-twofa';
      const cookieStore = await cookies();
      const activeEnv = cookieStore.get('activeEnv')?.value ?? 'Local';
      const envDetails = await _getEnv(activeEnv);
      const hasSessionCookie = Boolean(
        cookieStore.get(`${envDetails.name}AccessToken`)?.value
      );

      if (response?.status === 401 && !isAuthAttempt && hasSessionCookie) {
        redirect('/login?session-timeout=true', RedirectType.replace);
      }
      if (hasSessionCookie && isPasswordChangeRequiredError(error)) {
        redirect(
          `${CHANGE_PASSWORD_PATH}?${PASSWORD_CHANGE_REQUIRED_PARAM}=true`,
          RedirectType.replace
        );
      }
      if (error.response) {
        console.error(
          `[API Error] ${error.config?.method?.toUpperCase()} ${error.config?.url} -> ${error.response.status}`,
          error.response.data
        );
      } else if (error.request) {
        console.error(
          `[API Error] ${error.config?.method?.toUpperCase()} ${error.config?.url} -> No response`,
          error.message
        );
      } else {
        console.error('[API Error] Request setup failed:', error.message);
      }
      return Promise.reject(stripRequest(error));
    }
  );
  return axiosInstance;
};
