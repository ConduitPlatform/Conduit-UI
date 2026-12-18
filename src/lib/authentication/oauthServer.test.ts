import { describe, expect, it } from 'vitest';
import type { OAuthClient } from '@/lib/models/OAuth';
import {
  buildOAuthClientInput,
  buildOAuthClientPatch,
  buildOAuthServerPatch,
  discoveryUrl,
  normalizeScopes,
  oauthClientFormSchema,
  toOAuthClientFormValues,
  oauthServerFormSchema,
  toOAuthServerFormValues,
  validateRedirectUri,
  type OAuthClientFormValues,
  type OAuthServerFormValues,
} from '@/lib/authentication/oauthServer';

const serverValues: OAuthServerFormValues = {
  enabled: true,
  loginUrl: 'https://login.example.com',
  consentMode: 'once',
  allowedScopes: ['openid', 'profile'],
  accessTokenLifetime: 3600,
  refreshTokenLifetime: 86400,
  offlineAccess: false,
};

const clientValues: OAuthClientFormValues = {
  name: 'Portal',
  type: 'confidential',
  redirectUris: ['https://app.example.com/cb'],
  allowedScopes: ['openid', 'email'],
  tokenEndpointAuthMethod: 'client_secret_basic',
  firstParty: false,
  requirePkce: true,
};

describe('validateRedirectUri', () => {
  it.each([
    ['https://app.example.com/cb', 'confidential'],
    ['http://localhost:3000/cb', 'confidential'],
    ['http://127.0.0.1/cb', 'confidential'],
    ['http://[::1]:8080/cb', 'confidential'],
    ['com.example.app:/callback', 'public'],
  ] as const)('accepts %s for a %s client', (uri, type) => {
    expect(validateRedirectUri(uri, type)).toBeNull();
  });

  it.each([
    ['http://app.example.com/cb', 'public'],
    ['com.example.app:/callback', 'confidential'],
    ['https://app.example.com/cb#frag', 'confidential'],
    ['https://*.example.com/cb', 'confidential'],
    ['javascript:alert(1)', 'public'],
    ['/relative', 'public'],
  ] as const)('rejects %s for a %s client', (uri, type) => {
    expect(validateRedirectUri(uri, type)).not.toBeNull();
  });
});

describe('oauthServerFormSchema', () => {
  it('requires a login URL to enable', () => {
    const result = oauthServerFormSchema.safeParse({
      ...serverValues,
      loginUrl: '',
    });
    expect(result.success).toBe(false);
  });

  it('allows an empty login URL while disabled', () => {
    expect(
      oauthServerFormSchema.safeParse({
        ...serverValues,
        enabled: false,
        loginUrl: '',
      }).success
    ).toBe(true);
  });

  it.each(['http://login.example.com', 'ftp://localhost', 'login'])(
    'rejects the login URL %s',
    loginUrl => {
      expect(
        oauthServerFormSchema.safeParse({ ...serverValues, loginUrl }).success
      ).toBe(false);
    }
  );

  it.each([
    'https://login.example.com',
    'http://localhost:3000/login',
    'http://127.0.0.1/login',
    'http://[::1]:8080/login',
  ])('accepts the login URL %s', loginUrl => {
    expect(
      oauthServerFormSchema.safeParse({ ...serverValues, loginUrl }).success
    ).toBe(true);
  });

  it.each([0, 59, 3601, 1.5])(
    'rejects an access token lifetime of %s',
    accessTokenLifetime => {
      expect(
        oauthServerFormSchema.safeParse({
          ...serverValues,
          accessTokenLifetime,
        }).success
      ).toBe(false);
    }
  );

  it.each([60, 3600])('accepts an access token lifetime of %s', lifetime => {
    expect(
      oauthServerFormSchema.safeParse({
        ...serverValues,
        accessTokenLifetime: lifetime,
      }).success
    ).toBe(true);
  });

  it('rejects a non-positive refresh token lifetime', () => {
    expect(
      oauthServerFormSchema.safeParse({
        ...serverValues,
        refreshTokenLifetime: 0,
      }).success
    ).toBe(false);
  });
});

describe('buildOAuthServerPatch', () => {
  it('drops offline_access without offline access and always keeps openid', () => {
    expect(normalizeScopes(['profile', 'offline_access'], false)).toEqual([
      'openid',
      'profile',
    ]);
    expect(normalizeScopes(['offline_access'], true)).toEqual([
      'openid',
      'offline_access',
    ]);
  });

  it('sends allowGuests for a realm only', () => {
    const values = { ...serverValues, allowGuests: true };
    expect(buildOAuthServerPatch(values, true).allowGuests).toBe(true);
    expect(buildOAuthServerPatch(values, false)).not.toHaveProperty(
      'allowGuests'
    );
  });

  it('never sends the issuer', () => {
    const values = toOAuthServerFormValues(
      {
        ...serverValues,
        issuer: 'https://c.example.com/acme',
        offlineAccess: false,
      },
      false
    );
    expect(buildOAuthServerPatch(values, false)).not.toHaveProperty('issuer');
  });
});

describe('oauthClientFormSchema', () => {
  it('requires a redirect URI and openid', () => {
    expect(
      oauthClientFormSchema.safeParse({ ...clientValues, redirectUris: [] })
        .success
    ).toBe(false);
    expect(
      oauthClientFormSchema.safeParse({
        ...clientValues,
        allowedScopes: ['email'],
      }).success
    ).toBe(false);
  });

  it('allows a custom scheme for public clients only', () => {
    const redirectUris = ['com.example.app:/cb'];
    expect(
      oauthClientFormSchema.safeParse({ ...clientValues, redirectUris }).success
    ).toBe(false);
    expect(
      oauthClientFormSchema.safeParse({
        ...clientValues,
        type: 'public',
        tokenEndpointAuthMethod: 'none',
        redirectUris,
      }).success
    ).toBe(true);
  });
});

describe('redirect URI limits', () => {
  const publicValues = {
    ...clientValues,
    type: 'public' as const,
    tokenEndpointAuthMethod: 'none' as const,
  };

  it('needs a dot in the custom scheme of a public client', () => {
    expect(
      oauthClientFormSchema.safeParse({
        ...publicValues,
        redirectUris: ['myapp:/cb'],
      }).success
    ).toBe(false);
  });

  it('allows at most 20 redirect URIs and 100 characters of name', () => {
    const redirectUris = Array.from(
      { length: 21 },
      (_, i) => `https://app.example.com/${i}`
    );
    expect(
      oauthClientFormSchema.safeParse({ ...clientValues, redirectUris }).success
    ).toBe(false);
    expect(
      oauthClientFormSchema.safeParse({
        ...clientValues,
        name: 'a'.repeat(101),
      }).success
    ).toBe(false);
  });
});

describe('buildOAuthClientInput', () => {
  it('forces auth method none for public clients', () => {
    expect(
      buildOAuthClientInput({ ...clientValues, type: 'public' })
        .tokenEndpointAuthMethod
    ).toBe('none');
  });

  it('keeps PKCE on for public clients', () => {
    expect(
      buildOAuthClientInput({
        ...clientValues,
        type: 'public',
        requirePkce: false,
      })
    ).not.toHaveProperty('requirePkce');
  });

  it('omits requirePkce unless a confidential client turns it off', () => {
    expect(buildOAuthClientInput(clientValues)).not.toHaveProperty(
      'requirePkce'
    );
  });

  it('lets confidential clients turn PKCE off', () => {
    expect(
      buildOAuthClientInput({ ...clientValues, requirePkce: false }).requirePkce
    ).toBe(false);
  });
});

describe('buildOAuthClientPatch', () => {
  const client: OAuthClient = {
    _id: 'c1',
    realm: null,
    clientId: 'abc',
    ...clientValues,
    disabled: false,
    createdAt: '',
    updatedAt: '',
  };

  it('is empty when nothing changed', () => {
    expect(buildOAuthClientPatch(clientValues, client)).toEqual({});
  });

  it('sends only the changed fields and never the type', () => {
    const patch = buildOAuthClientPatch(
      { ...clientValues, name: ' Portal 2 ', firstParty: true },
      client
    );
    expect(patch).toEqual({ name: 'Portal 2', firstParty: true });
    expect(patch).not.toHaveProperty('type');
  });
});

describe('clients without a requirePkce field', () => {
  const legacy = {
    _id: 'c1',
    realm: null,
    clientId: 'abc',
    ...clientValues,
    requirePkce: undefined,
    disabled: false,
    createdAt: '',
    updatedAt: '',
  } as OAuthClient;

  it('edits as PKCE required and patches nothing when untouched', () => {
    const values = toOAuthClientFormValues(legacy);
    expect(values.requirePkce).toBe(true);
    expect(oauthClientFormSchema.safeParse(values).success).toBe(true);
    expect(buildOAuthClientPatch(values, legacy)).toEqual({});
  });

  it('patches only requirePkce when it is turned off', () => {
    expect(
      buildOAuthClientPatch({ ...clientValues, requirePkce: false }, legacy)
    ).toEqual({ requirePkce: false });
  });
});

describe('discoveryUrl', () => {
  it('appends the well-known path once', () => {
    expect(discoveryUrl('https://c.example.com/acme/')).toBe(
      'https://c.example.com/acme/.well-known/openid-configuration'
    );
  });
});
