/**
 * Conduit as an OAuth/OIDC provider (realm and global issuers) and Conduit OAuth login
 * connections. Shapes of the admin API.
 */

export const OAUTH_SERVER_SCOPES = [
  'openid',
  'profile',
  'email',
  'offline_access',
] as const;

export type OAuthServerScope = (typeof OAUTH_SERVER_SCOPES)[number];

export type OAuthConsentMode = 'always' | 'once' | 'skipFirstParty';

/**
 * Global settings live in the authentication config as `oauthServer`; a realm's live in
 * `RealmSettings.oauthServer` and add `allowGuests`.
 */
export type OAuthServerSettings = {
  enabled: boolean;
  /** Read-only. Frozen by the backend when the server is first enabled. */
  issuer?: string;
  /** Operator login page that receives `?oauth_request=<id>`. */
  loginUrl: string;
  consentMode: OAuthConsentMode;
  allowedScopes: OAuthServerScope[];
  /** Seconds. */
  accessTokenLifetime: number;
  /** Seconds. Absolute lifetime of a refresh token family. */
  refreshTokenLifetime: number;
  offlineAccess: boolean;
};

export const OAUTH_RATE_LIMIT_KEYS = [
  'authorize',
  'resume',
  'token',
  'userinfo',
  'revoke',
  'request',
  'connectionInit',
  'connectionCallback',
] as const;

export type OAuthRateLimitKey = (typeof OAUTH_RATE_LIMIT_KEYS)[number];

export type OAuthRateLimit = {
  maxRequests: number;
  /** Seconds. */
  resetInterval: number;
};

/** Global only: per-IP limits on the OAuth endpoints and the connection login routes. */
export type OAuthRateLimits = Record<OAuthRateLimitKey, OAuthRateLimit>;

export type RealmOAuthServerSettings = OAuthServerSettings & {
  allowGuests: boolean;
};

export type OAuthClientType = 'confidential' | 'public';

export type OAuthClientAuthMethod =
  | 'client_secret_basic'
  | 'client_secret_post'
  | 'none';

export type OAuthClient = {
  _id: string;
  /** Realm team id; `null` for the global issuer. */
  realm: string | null;
  clientId: string;
  name: string;
  logo?: string | null;
  type: OAuthClientType;
  redirectUris: string[];
  allowedScopes: OAuthServerScope[];
  tokenEndpointAuthMethod: OAuthClientAuthMethod;
  firstParty: boolean;
  /** Only confidential clients may turn PKCE off. Absent on older backends: required. */
  requirePkce?: boolean;
  disabled: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OAuthClientInput = Pick<
  OAuthClient,
  | 'name'
  | 'type'
  | 'redirectUris'
  | 'allowedScopes'
  | 'tokenEndpointAuthMethod'
  | 'firstParty'
  | 'requirePkce'
> & { logo?: string; disabled?: boolean };

/** Create and rotate responses. The secret is returned once; public clients get none. */
export type OAuthClientWithSecret = {
  client: OAuthClient;
  clientSecret?: string;
};

export type OAuthConnectionType = 'conduit' | 'oidc';

export type OAuthConnection = {
  _id: string;
  /** URL-safe, unique, locked after create. */
  slug: string;
  displayName: string;
  icon?: string | null;
  type: OAuthConnectionType;
  issuerUrl: string;
  clientId: string;
  /** Read-only: the secret itself is never returned. */
  hasClientSecret: boolean;
  scopes: string[];
  trustEmail: boolean;
  accountLinking: boolean;
  enabled: boolean;
  /** Read-only. Redirect URI to register on the remote Conduit. */
  callbackUrl: string;
  /** Users with a linked identity from this connection. */
  linkedUsers?: number;
  createdAt: string;
  updatedAt: string;
};

export type OAuthConnectionInput = Pick<
  OAuthConnection,
  | 'displayName'
  | 'issuerUrl'
  | 'clientId'
  | 'scopes'
  | 'trustEmail'
  | 'accountLinking'
  | 'enabled'
> & {
  icon?: string;
  /** Create only. */
  slug?: string;
  type?: OAuthConnectionType;
  /** Write-only. Omit to keep the stored secret. */
  clientSecret?: string;
};

/** One allowed connection in `RealmSettings.strategies.connections`. */
export type RealmConnection = {
  /** Connection `_id`. */
  connection: string;
  /** `undefined` inherits the connection's `accountLinking`. */
  accountLinking?: boolean;
};

/** What the Discover button shows for an issuer URL. */
export type OAuthDiscoveryResult = {
  issuer: string;
  /** Realm slug from a Conduit issuer path; `null` for a global issuer. */
  realm: string | null;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  userinfoEndpoint?: string;
  jwksUri: string;
  scopesSupported?: string[];
};

export type OAuthIssuerReset = {
  issuer: string;
  previousIssuer: string;
  revokedGrants: number;
};

export type OidcKeyRotation = {
  kid: string;
  previousKid: string;
};
