'use server';
import { getApiClient } from '@/lib/api';
import { type ActionResult, runAction } from '@/lib/api/action-result';
import type {
  OAuthClient,
  OAuthClientInput,
  OAuthClientWithSecret,
  OAuthConnection,
  OAuthConnectionInput,
  OAuthDiscoveryResult,
  OAuthIssuerReset,
  OidcKeyRotation,
} from '@/lib/models/OAuth';
import { OAUTH_LIST_LIMIT } from '@/lib/authentication/oauthServer';

/** `realm` is a realm team id, or `null` for the global issuer. */
function clientsPath(realm: string | null) {
  return realm
    ? `/authentication/realms/${realm}/oauth-clients`
    : `/authentication/oauth-clients`;
}

export const getOAuthClients = async (
  realm: string | null
): Promise<ActionResult<{ clients: OAuthClient[]; count: number }>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).get(clientsPath(realm), { params: { skip: 0, limit: OAUTH_LIST_LIMIT } });
    return res.data;
  });

export const createOAuthClient = async (
  realm: string | null,
  body: OAuthClientInput
): Promise<ActionResult<OAuthClientWithSecret>> =>
  runAction(async () => {
    const res = await (await getApiClient()).post(clientsPath(realm), body);
    return res.data;
  });

export const updateOAuthClient = async (
  realm: string | null,
  id: string,
  body: Partial<Omit<OAuthClientInput, 'type'>>
): Promise<ActionResult<OAuthClient>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).patch(`${clientsPath(realm)}/${id}`, body);
    return res.data;
  });

export const deleteOAuthClient = async (
  realm: string | null,
  id: string
): Promise<ActionResult<void>> =>
  runAction(async () => {
    await (await getApiClient()).delete(`${clientsPath(realm)}/${id}`);
  });

export const rotateOAuthClientSecret = async (
  realm: string | null,
  id: string
): Promise<ActionResult<OAuthClientWithSecret>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post(`${clientsPath(realm)}/${id}/rotate-secret`);
    return res.data;
  });

export const getOAuthConnections = async (): Promise<
  ActionResult<{ connections: OAuthConnection[]; count: number }>
> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).get(`/authentication/oauth-connections`, {
      params: { skip: 0, limit: OAUTH_LIST_LIMIT },
    });
    return res.data;
  });

export const createOAuthConnection = async (
  body: OAuthConnectionInput
): Promise<ActionResult<OAuthConnection>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post(`/authentication/oauth-connections`, body);
    return res.data;
  });

export const updateOAuthConnection = async (
  id: string,
  body: Partial<Omit<OAuthConnectionInput, 'slug' | 'type'>>
): Promise<ActionResult<OAuthConnection>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).patch(`/authentication/oauth-connections/${id}`, body);
    return res.data;
  });

export const deleteOAuthConnection = async (
  id: string
): Promise<ActionResult<void>> =>
  runAction(async () => {
    await (
      await getApiClient()
    ).delete(`/authentication/oauth-connections/${id}`);
  });

/** Asks the backend to fetch and check the issuer's discovery document. */
export const discoverOAuthIssuer = async (
  issuerUrl: string
): Promise<ActionResult<OAuthDiscoveryResult>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post(`/authentication/oauth-connections/discover`, { issuerUrl });
    return res.data;
  });

/** Recomputes the issuer from the current router hostUrl and revokes every grant of it. */
export const resetOAuthIssuer = async (
  realm: string | null
): Promise<ActionResult<OAuthIssuerReset>> =>
  runAction(async () => {
    const path = realm
      ? `/authentication/realms/${realm}/oauth-server/reset-issuer`
      : `/authentication/oauth-server/reset-issuer`;
    const res = await (await getApiClient()).post(path);
    return res.data;
  });

/** Rotates the keypair shared by every issuer. `force` overrides a still-active previous key. */
export const rotateOidcSigningKeys = async (
  force?: boolean
): Promise<ActionResult<OidcKeyRotation>> =>
  runAction(async () => {
    const res = await (
      await getApiClient()
    ).post(`/authentication/oauth-server/signing-keys/rotate`, { force });
    return res.data;
  });
