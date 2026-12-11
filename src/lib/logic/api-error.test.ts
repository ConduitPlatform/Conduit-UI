import { describe, expect, it } from 'vitest';
import {
  formatAdminApiError,
  formatCommunicationsApiError,
  formatEmailTemplatesApiError,
  isAxiosNotFoundError,
  isNextNavigationError,
  reauthErrorMessage,
  withAdminApiError,
} from '@/lib/logic/api-error';

describe('isAxiosNotFoundError', () => {
  it('detects 404 on the error or its cause chain', () => {
    const axios404 = { response: { status: 404 } };
    expect(isAxiosNotFoundError(axios404)).toBe(true);
    expect(
      isAxiosNotFoundError(
        Object.assign(new Error('Server Components render'), {
          cause: axios404,
        })
      )
    ).toBe(true);
    expect(isAxiosNotFoundError({ response: { status: 500 } })).toBe(false);
  });
});

describe('formatAdminApiError', () => {
  it('prefers the API response message from axios-like errors', () => {
    expect(
      formatAdminApiError({
        message: 'Request failed with status code 500',
        response: {
          status: 500,
          data: {
            message:
              'Admin validation failed: username: Path `username` is required.',
          },
        },
      })
    ).toBe('Admin validation failed: username: Path `username` is required.');
  });
});

describe('formatEmailTemplatesApiError', () => {
  it('explains a Router HTML 404', () => {
    expect(
      formatEmailTemplatesApiError({
        response: {
          status: 404,
          data: '<pre>Cannot GET /email/templates</pre>',
        },
      })
    ).toContain('Admin API');
  });

  it('explains an admin route 404 that has no API message', () => {
    expect(
      formatEmailTemplatesApiError({
        response: { status: 404, data: '' },
      })
    ).toContain('GET /email/templates');
  });

  it('keeps a JSON 404 message from the API', () => {
    expect(
      formatEmailTemplatesApiError({
        response: {
          status: 404,
          data: { message: 'Template does not exist' },
        },
      })
    ).toBe('Template does not exist');
  });

  it('reads a 404 nested on the error cause', () => {
    expect(
      formatCommunicationsApiError(
        Object.assign(new Error('Server Components render'), {
          cause: { response: { status: 404, data: '' } },
        })
      )
    ).toContain('CommunicationTemplate');
  });
});

describe('withAdminApiError', () => {
  it('rethrows Next.js navigation errors unchanged', async () => {
    const redirect = Object.assign(new Error('NEXT_REDIRECT'), {
      digest: 'NEXT_REDIRECT;replace;/login;307;',
    });
    await expect(
      withAdminApiError(async () => {
        throw redirect;
      })
    ).rejects.toBe(redirect);
    expect(isNextNavigationError(redirect)).toBe(true);
  });

  it('rethrows static-generation bailouts so next build can mark the route dynamic', async () => {
    const dynamic = Object.assign(
      new Error(
        "Dynamic server usage: Route /settings/user-settings couldn't be rendered statically because it used `cookies`."
      ),
      { digest: 'DYNAMIC_SERVER_USAGE' }
    );
    await expect(
      withAdminApiError(async () => {
        throw dynamic;
      })
    ).rejects.toBe(dynamic);
  });

  it('rethrows a static-generation bailout nested as an error cause', async () => {
    const dynamic = Object.assign(new Error('Dynamic server usage: cookies'), {
      digest: 'DYNAMIC_SERVER_USAGE',
    });
    const wrapped = new Error('wrapper', { cause: dynamic });
    await expect(
      withAdminApiError(async () => {
        throw wrapped;
      })
    ).rejects.toBe(dynamic);
  });

  it('converts axios-like failures into a plain Error so Server Actions can serialize them', async () => {
    const axiosLike = {
      message: 'Request failed with status code 500',
      response: {
        status: 500,
        data: { message: 'Username already exists' },
      },
    };
    await expect(
      withAdminApiError(async () => {
        throw axiosLike;
      })
    ).rejects.toEqual(
      expect.objectContaining({ message: 'Username already exists' })
    );
    await expect(
      withAdminApiError(async () => {
        throw axiosLike;
      })
    ).rejects.toBeInstanceOf(Error);
  });
});

describe('reauthErrorMessage', () => {
  const failure = (code: string, message = 'raw', status?: number) => ({
    ok: false as const,
    code,
    message,
    status,
  });

  it.each([
    ['ADMIN_REAUTH_FAILED', /password or authenticator code is incorrect/],
    [
      'ADMIN_REAUTH_NOT_ALLOWED_FOR_API_TOKEN',
      /cannot be performed with an API token/,
    ],
    ['ADMIN_LOGIN_THROTTLED', /Too many failed attempts/],
    ['API_TOKEN_EXPIRY_TOO_LONG', /between 1 and 365 days/],
  ])('maps %s', (code, message) => {
    expect(reauthErrorMessage(failure(code))).toMatch(message);
  });

  it('maps HTTP 429 without a known code to the throttle message', () => {
    expect(
      reauthErrorMessage(failure('RESOURCE_EXHAUSTED', 'slow down', 429))
    ).toMatch(/Too many failed attempts/);
  });

  it('falls back to the API message', () => {
    expect(reauthErrorMessage(failure('BAD_REQUEST', 'bad input', 400))).toBe(
      'bad input'
    );
  });
});
