import { FIXED_NOW, MOCK_ROUTER_HOST_URL } from './constants.ts';
import { MockHttpError, REALM_SLUG_PATTERN } from './auth-state.ts';
import type { MockAuthState, MockOAuthConnection } from './types.ts';

/** Conduit OAuth connections: `/authentication/oauth-connections` and its discover route. */

function bad(message: string): MockHttpError {
  return new MockHttpError(400, message, 'OAUTH_CONNECTION_INVALID');
}

function record(body: unknown): Record<string, unknown> {
  return typeof body === 'object' && body !== null
    ? (body as Record<string, unknown>)
    : {};
}

function read(connection: MockOAuthConnection) {
  const { clientSecret, ...rest } = connection;
  return {
    ...rest,
    icon: rest.icon ?? null,
    hasClientSecret: Boolean(clientSecret),
    callbackUrl: `${MOCK_ROUTER_HOST_URL}/hook/authentication/conduit/${connection.slug}`,
  };
}

function find(auth: MockAuthState, id: string): MockOAuthConnection {
  const connection = auth.connections.find(item => item._id === id);
  if (!connection)
    throw new MockHttpError(
      404,
      'OAuth connection not found',
      'OAUTH_CONNECTION_NOT_FOUND'
    );
  return connection;
}

export function listConnections(auth: MockAuthState) {
  return {
    connections: auth.connections.map(item => read(item)),
    count: auth.connections.length,
  };
}

export function createConnection(auth: MockAuthState, body: unknown) {
  const input = record(body);
  const slug = typeof input.slug === 'string' ? input.slug : '';
  if (!REALM_SLUG_PATTERN.test(slug)) throw bad('Invalid slug');
  if (typeof input.clientSecret !== 'string' || !input.clientSecret.trim()) {
    throw bad('clientSecret is required');
  }
  if (auth.connections.some(item => item.slug === slug)) {
    throw new MockHttpError(
      409,
      'OAuth connection slug is taken',
      'OAUTH_CONNECTION_SLUG_TAKEN'
    );
  }
  const connection: MockOAuthConnection = {
    _id: `65f0000000000000000e${(auth.connections.length + 1)
      .toString(16)
      .padStart(3, '0')}`,
    slug,
    displayName: String(input.displayName ?? ''),
    type: 'conduit',
    issuerUrl: String(input.issuerUrl ?? ''),
    clientId: String(input.clientId ?? ''),
    clientSecret: input.clientSecret,
    scopes: Array.isArray(input.scopes) ? (input.scopes as string[]) : [],
    trustEmail: input.trustEmail === true,
    accountLinking: input.accountLinking === true,
    enabled: input.enabled !== false,
    linkedUsers: 0,
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
  };
  auth.connections.push(connection);
  return read(connection);
}

export function updateConnection(
  auth: MockAuthState,
  id: string,
  body: unknown
) {
  const connection = find(auth, id);
  const input = record(body);
  if ('slug' in input) throw bad('slug cannot be changed');
  if (
    'issuerUrl' in input &&
    input.issuerUrl !== connection.issuerUrl &&
    connection.linkedUsers > 0
  ) {
    throw new MockHttpError(
      412,
      'Users are linked to this OAuth connection',
      'OAUTH_CONNECTION_HAS_LINKED_USERS'
    );
  }
  const { clientSecret, ...rest } = input;
  if (typeof clientSecret === 'string' && clientSecret) {
    connection.clientSecret = clientSecret;
  }
  Object.assign(connection, rest, { updatedAt: FIXED_NOW });
  return read(connection);
}

export function deleteConnection(auth: MockAuthState, id: string) {
  find(auth, id);
  auth.connections = auth.connections.filter(item => item._id !== id);
  for (const settings of auth.realmSettings) {
    const allowed = settings.strategies.connections as
      | Array<{ connection: string }>
      | undefined;
    if (allowed) {
      settings.strategies.connections = allowed.filter(
        c => c.connection !== id
      );
    }
  }
  return { message: 'OAuth connection deleted' };
}

/** Accepts `<host>/hook/authentication/oidc[/<realm>]`; anything else is not a Conduit issuer. */
export function discoverIssuer(body: unknown) {
  const issuerUrl = String(record(body).issuerUrl ?? '');
  let url: URL;
  try {
    url = new URL(issuerUrl);
  } catch {
    throw bad('Issuer URL is not a valid URL');
  }
  const match = /^\/hook\/authentication\/oidc(?:\/([^/]+))?\/?$/.exec(
    url.pathname
  );
  if (!match) throw bad('Not a Conduit issuer: discovery document not found');
  const issuer = `${url.origin}${url.pathname.replace(/\/$/, '')}`;
  return {
    issuer,
    realm: match[1] ?? null,
    authorizationEndpoint: `${issuer}/authorize`,
    tokenEndpoint: `${issuer}/token`,
    userinfoEndpoint: `${issuer}/userinfo`,
    jwksUri: `${issuer}/jwks`,
    scopesSupported: ['openid', 'profile', 'email', 'offline_access'],
  };
}
