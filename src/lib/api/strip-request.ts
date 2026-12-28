import type { AxiosError, AxiosResponse } from 'axios';

/**
 * Next.js logs uncaught errors with all their fields. An axios error holds the request: the master
 * key, the admin's token, the body, which can be a password, and the URL, which can hold credentials.
 * Keep only what callers read.
 */
export function stripRequest(error: AxiosError): AxiosError {
  const { response } = error;
  delete error.config;
  delete error.request;
  if (response) {
    const { status, statusText, data } = response;
    error.response = { status, statusText, data } as AxiosResponse;
  }
  return error;
}
