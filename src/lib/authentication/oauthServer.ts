import { z } from 'zod';
import {
  OAUTH_SERVER_SCOPES,
  type OAuthClient,
  type OAuthClientInput,
  type OAuthClientType,
  type OAuthConsentMode,
  type OAuthServerSettings,
  type RealmOAuthServerSettings,
} from '@/lib/models/OAuth';

export const CONSENT_MODE_OPTIONS: {
  value: OAuthConsentMode;
  label: string;
}[] = [
  { value: 'always', label: 'Always ask' },
  { value: 'once', label: 'Ask once per app' },
  { value: 'skipFirstParty', label: 'Skip for first-party apps' },
];

/** Page size of the application and connection lists. */
export const OAUTH_LIST_LIMIT = 100;

export const discoveryUrl = (issuer: string) =>
  `${issuer.replace(/\/+$/, '')}/.well-known/openid-configuration`;

/* -------------------------------------------------------------------------- */
/* Server settings                                                            */
/* -------------------------------------------------------------------------- */

export const LOOPBACK_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

/** https, or http for loopback hosts. */
export function isSecureUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' ||
      (url.protocol === 'http:' && LOOPBACK_HOSTS.includes(url.hostname))
    );
  } catch {
    return false;
  }
}

export const SECURE_URL_MESSAGE =
  'Enter an https URL (http is only allowed for localhost, 127.0.0.1 and [::1])';

export const ACCESS_TOKEN_LIFETIME_RANGE = { min: 60, max: 3600 };

const seconds = (what: string) =>
  z
    .number({ error: `Enter the ${what} in seconds` })
    .int('Enter a whole number of seconds');

export const oauthServerFormSchema = z
  .object({
    enabled: z.boolean(),
    loginUrl: z.string().trim(),
    consentMode: z.enum(['always', 'once', 'skipFirstParty']),
    allowedScopes: z.array(z.enum(OAUTH_SERVER_SCOPES)),
    accessTokenLifetime: seconds('access token lifetime')
      .min(
        ACCESS_TOKEN_LIFETIME_RANGE.min,
        `Must be between ${ACCESS_TOKEN_LIFETIME_RANGE.min} and ${ACCESS_TOKEN_LIFETIME_RANGE.max} seconds`
      )
      .max(
        ACCESS_TOKEN_LIFETIME_RANGE.max,
        `Must be between ${ACCESS_TOKEN_LIFETIME_RANGE.min} and ${ACCESS_TOKEN_LIFETIME_RANGE.max} seconds`
      ),
    refreshTokenLifetime: seconds('refresh token lifetime').positive(
      'Must be greater than 0'
    ),
    offlineAccess: z.boolean(),
    /** Realm only: absent for the global issuer. */
    allowGuests: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.enabled && !value.loginUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['loginUrl'],
        message: 'A login URL is required to enable the OAuth server',
      });
    } else if (value.loginUrl && !isSecureUrl(value.loginUrl)) {
      ctx.addIssue({
        code: 'custom',
        path: ['loginUrl'],
        message: SECURE_URL_MESSAGE,
      });
    }
  });

export type OAuthServerFormValues = z.infer<typeof oauthServerFormSchema>;

export function toOAuthServerFormValues(
  settings: OAuthServerSettings | RealmOAuthServerSettings,
  realm: boolean
): OAuthServerFormValues {
  return {
    enabled: settings.enabled,
    loginUrl: settings.loginUrl,
    consentMode: settings.consentMode,
    allowedScopes: settings.allowedScopes,
    accessTokenLifetime: settings.accessTokenLifetime,
    refreshTokenLifetime: settings.refreshTokenLifetime,
    offlineAccess: settings.offlineAccess,
    ...(realm
      ? { allowGuests: (settings as RealmOAuthServerSettings).allowGuests }
      : {}),
  };
}

/** `openid` is always granted, and `offline_access` only exists with offline access on. */
export function normalizeScopes(
  scopes: readonly string[],
  offlineAccess: boolean
) {
  return OAUTH_SERVER_SCOPES.filter(
    scope =>
      scope === 'openid' ||
      (scopes.includes(scope) && (scope !== 'offline_access' || offlineAccess))
  );
}

/** Body for `oauthServer` in a realm or global settings PATCH. The issuer is read-only. */
export function buildOAuthServerPatch(
  values: OAuthServerFormValues,
  realm: boolean
): Omit<OAuthServerSettings, 'issuer'> & { allowGuests?: boolean } {
  const { allowGuests, ...rest } = values;
  return {
    ...rest,
    allowedScopes: normalizeScopes(rest.allowedScopes, rest.offlineAccess),
    ...(realm && allowGuests !== undefined ? { allowGuests } : {}),
  };
}

/* -------------------------------------------------------------------------- */
/* Clients                                                                    */
/* -------------------------------------------------------------------------- */

export const MAX_REDIRECT_URIS = 20;
export const MAX_REDIRECT_URI_LENGTH = 2048;
export const MAX_CLIENT_NAME_LENGTH = 100;

/** Returns the reason a redirect URI is not acceptable, or `null` if it is. */
export function validateRedirectUri(
  value: string,
  type: OAuthClientType
): string | null {
  if (value.length > MAX_REDIRECT_URI_LENGTH) {
    return `At most ${MAX_REDIRECT_URI_LENGTH} characters`;
  }
  if (value.includes('*')) return 'Wildcards are not allowed';
  if (value.includes('#')) return 'Fragments are not allowed';
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return 'Enter an absolute URI';
  }
  if (url.protocol === 'https:') return null;
  if (url.protocol === 'http:') {
    return LOOPBACK_HOSTS.includes(url.hostname)
      ? null
      : 'http is only allowed for localhost, 127.0.0.1 and [::1]';
  }
  if (type !== 'public') {
    return 'Custom schemes are only allowed for public clients';
  }
  return url.protocol.slice(0, -1).includes('.')
    ? null
    : 'Custom schemes need a dot, like com.example.app:';
}

export const oauthClientFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(
        MAX_CLIENT_NAME_LENGTH,
        `At most ${MAX_CLIENT_NAME_LENGTH} characters`
      ),
    type: z.enum(['confidential', 'public']),
    redirectUris: z.array(z.string().min(1)),
    allowedScopes: z.array(z.enum(OAUTH_SERVER_SCOPES)),
    tokenEndpointAuthMethod: z.enum([
      'client_secret_basic',
      'client_secret_post',
      'none',
    ]),
    firstParty: z.boolean(),
    requirePkce: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.redirectUris.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['redirectUris'],
        message: 'Add at least one redirect URI',
      });
    }
    if (value.redirectUris.length > MAX_REDIRECT_URIS) {
      ctx.addIssue({
        code: 'custom',
        path: ['redirectUris'],
        message: `At most ${MAX_REDIRECT_URIS} redirect URIs`,
      });
    }
    for (const uri of value.redirectUris) {
      const problem = validateRedirectUri(uri, value.type);
      if (problem) {
        ctx.addIssue({
          code: 'custom',
          path: ['redirectUris'],
          message: `${uri}: ${problem}`,
        });
      }
    }
    if (!value.allowedScopes.includes('openid')) {
      ctx.addIssue({
        code: 'custom',
        path: ['allowedScopes'],
        message: 'openid is required',
      });
    }
    if (
      value.type === 'confidential' &&
      value.tokenEndpointAuthMethod === 'none'
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['tokenEndpointAuthMethod'],
        message: 'Confidential clients need a client secret method',
      });
    }
  });

export type OAuthClientFormValues = z.infer<typeof oauthClientFormSchema>;

export const DEFAULT_OAUTH_CLIENT_VALUES: OAuthClientFormValues = {
  name: '',
  type: 'confidential',
  redirectUris: [],
  allowedScopes: ['openid', 'profile', 'email'],
  tokenEndpointAuthMethod: 'client_secret_basic',
  firstParty: false,
  requirePkce: true,
};

export const toOAuthClientFormValues = (
  client: OAuthClient
): OAuthClientFormValues => ({
  name: client.name,
  type: client.type,
  redirectUris: client.redirectUris,
  allowedScopes: client.allowedScopes,
  tokenEndpointAuthMethod: client.tokenEndpointAuthMethod,
  firstParty: client.firstParty,
  requirePkce: client.requirePkce !== false,
});

/** Public clients have no secret: their auth method is `none` and PKCE is required. */
export function buildOAuthClientInput(
  values: OAuthClientFormValues
): OAuthClientInput {
  const { requirePkce, ...rest } = values;
  return {
    ...rest,
    name: values.name.trim(),
    tokenEndpointAuthMethod:
      values.type === 'public' ? 'none' : values.tokenEndpointAuthMethod,
    ...(values.type === 'confidential' && !requirePkce
      ? { requirePkce: false }
      : {}),
  };
}

/** Only the fields that differ from `client`. The type cannot change after create. */
export function buildOAuthClientPatch(
  values: OAuthClientFormValues,
  client: OAuthClient
): Partial<Omit<OAuthClientInput, 'type'>> {
  const { type: _type, ...next } = buildOAuthClientInput(values);
  const patch: Record<string, unknown> = {};
  const requirePkce = next.requirePkce ?? true;
  if (requirePkce !== (client.requirePkce ?? true)) {
    patch.requirePkce = requirePkce;
  }
  for (const key of Object.keys(next) as (keyof typeof next)[]) {
    if (key === 'requirePkce') continue;
    if (JSON.stringify(next[key]) !== JSON.stringify(client[key])) {
      patch[key] = next[key];
    }
  }
  return patch;
}
