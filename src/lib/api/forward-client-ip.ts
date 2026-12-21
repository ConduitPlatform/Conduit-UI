import { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { headers } from 'next/headers';

const CLIENT_IP_HEADER_NAMES = [
  'x-forwarded-for',
  'cf-connecting-ip',
  'x-real-ip',
] as const;

type ClientIpHeaderName = (typeof CLIENT_IP_HEADER_NAMES)[number];

export type ClientIpHeaders = Partial<Record<ClientIpHeaderName, string>>;

function sanitizeClientIpHeaderValue(
  value: string | null | undefined
): string | undefined {
  if (typeof value !== 'string') return undefined;
  const sanitized = value.replace(/[\r\n]/g, '').trim();
  return sanitized === '' ? undefined : sanitized;
}

export function pickClientIpHeaders(
  getHeader: (name: string) => string | null
): ClientIpHeaders {
  const forwarded: ClientIpHeaders = {};
  for (const name of CLIENT_IP_HEADER_NAMES) {
    const value = sanitizeClientIpHeaderValue(getHeader(name));
    if (value) forwarded[name] = value;
  }
  return forwarded;
}

export async function readIncomingClientIpHeaders(): Promise<ClientIpHeaders> {
  try {
    const incoming = await headers();
    return pickClientIpHeaders(name => incoming.get(name));
  } catch {
    return {};
  }
}

export function applyClientIpHeaders(
  config: InternalAxiosRequestConfig,
  incoming: ClientIpHeaders
): InternalAxiosRequestConfig {
  const requestHeaders = AxiosHeaders.from(config.headers);

  for (const name of CLIENT_IP_HEADER_NAMES) {
    const value = incoming[name];
    if (!value || requestHeaders.has(name)) continue;
    requestHeaders.set(name, value);
  }

  config.headers = requestHeaders;
  return config;
}
