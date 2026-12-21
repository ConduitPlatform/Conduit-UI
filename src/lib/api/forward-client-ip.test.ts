import { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const headerStore = vi.hoisted(() => ({
  get: vi.fn<(name: string) => string | null>(),
}));
const headersMock = vi.hoisted(() => vi.fn(async () => headerStore));

vi.mock('next/headers', () => ({
  headers: headersMock,
}));

import {
  applyClientIpHeaders,
  pickClientIpHeaders,
  readIncomingClientIpHeaders,
} from '@/lib/api/forward-client-ip';

const requestConfig = (
  headers: Record<string, string> = {}
): InternalAxiosRequestConfig =>
  ({
    headers: AxiosHeaders.from(headers),
  }) as InternalAxiosRequestConfig;

beforeEach(() => {
  vi.clearAllMocks();
  headersMock.mockImplementation(async () => headerStore);
  headerStore.get.mockReturnValue(null);
});

describe('pickClientIpHeaders', () => {
  it('preserves the full x-forwarded-for chain', () => {
    const incoming = new Headers({
      'x-forwarded-for': '203.0.113.10, 198.51.100.20, 192.0.2.30',
    });

    expect(pickClientIpHeaders(name => incoming.get(name))).toEqual({
      'x-forwarded-for': '203.0.113.10, 198.51.100.20, 192.0.2.30',
    });
  });

  it('forwards cf-connecting-ip and x-real-ip when present', () => {
    const incoming = new Headers({
      'cf-connecting-ip': '203.0.113.10',
      'x-real-ip': '203.0.113.10',
    });

    expect(pickClientIpHeaders(name => incoming.get(name))).toEqual({
      'cf-connecting-ip': '203.0.113.10',
      'x-real-ip': '203.0.113.10',
    });
  });

  it('trims values, strips CR/LF, and skips empty headers', () => {
    const incoming = {
      get: (name: string) => {
        if (name === 'x-forwarded-for') return '  203.0.113.10\r\n, 10.0.0.1  ';
        if (name === 'cf-connecting-ip') return '   ';
        if (name === 'x-real-ip') return '\r\n';
        return null;
      },
    };

    expect(pickClientIpHeaders(name => incoming.get(name))).toEqual({
      'x-forwarded-for': '203.0.113.10, 10.0.0.1',
    });
  });
});

describe('readIncomingClientIpHeaders', () => {
  it('reads client IP headers from the incoming request', async () => {
    headerStore.get.mockImplementation(name => {
      if (name === 'x-forwarded-for') return '203.0.113.10, 10.0.0.1';
      if (name === 'cf-connecting-ip') return '203.0.113.10';
      return null;
    });

    await expect(readIncomingClientIpHeaders()).resolves.toEqual({
      'x-forwarded-for': '203.0.113.10, 10.0.0.1',
      'cf-connecting-ip': '203.0.113.10',
    });
  });

  it('returns no headers when called outside a request scope', async () => {
    headersMock.mockRejectedValue(new Error('outside request scope'));

    await expect(readIncomingClientIpHeaders()).resolves.toEqual({});
  });
});

describe('applyClientIpHeaders', () => {
  it('sets forwarded headers on the outgoing request', () => {
    const config = applyClientIpHeaders(requestConfig(), {
      'x-forwarded-for': '203.0.113.10, 10.0.0.1',
      'x-real-ip': '203.0.113.10',
    });

    expect(config.headers.get('x-forwarded-for')).toBe(
      '203.0.113.10, 10.0.0.1'
    );
    expect(config.headers.get('x-real-ip')).toBe('203.0.113.10');
    expect(config.headers.has('cf-connecting-ip')).toBe(false);
  });

  it('does not clobber headers already set on the request', () => {
    const config = applyClientIpHeaders(
      requestConfig({ 'x-forwarded-for': '198.51.100.20' }),
      {
        'x-forwarded-for': '203.0.113.10',
        'cf-connecting-ip': '203.0.113.10',
      }
    );

    expect(config.headers.get('x-forwarded-for')).toBe('198.51.100.20');
    expect(config.headers.get('cf-connecting-ip')).toBe('203.0.113.10');
  });
});
