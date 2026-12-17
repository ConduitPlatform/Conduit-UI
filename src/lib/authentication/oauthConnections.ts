import { z } from 'zod';
import { OAUTH_PROVIDER_KEYS, type Realm } from '@/lib/models/Realm';
import type { OAuthConnection, OAuthConnectionInput } from '@/lib/models/OAuth';
import { slugSchema } from '@/lib/authentication/realms';
import {
  isSecureUrl,
  SECURE_URL_MESSAGE,
} from '@/lib/authentication/oauthServer';

export const DEFAULT_CONNECTION_SCOPES = ['openid', 'profile', 'email'];

/** Route segments of the backend (strategies, OIDC endpoints) a connection slug must not shadow. */
const RESERVED_SLUGS = [
  'local',
  'username',
  'magiclink',
  'magic-link',
  'phone',
  'metamask',
  'biometric',
  'conduit',
  'oidc',
  'global',
  'native',
  'well-known',
  'jwks',
  'authorize',
  'token',
  'userinfo',
  'revoke',
  'resume',
];

/** Names a connection slug must not shadow: built-in providers and strategies. */
export const reservedConnectionSlugs = (
  strategyKeys: readonly string[]
): string[] => [
  ...new Set([...OAUTH_PROVIDER_KEYS, ...RESERVED_SLUGS, ...strategyKeys]),
];

/** A secret is required to create a connection; on edit a blank one keeps the stored secret. */
export const connectionFormSchema = (
  reserved: readonly string[],
  isEdit: boolean
) =>
  z
    .object({
      displayName: z
        .string()
        .trim()
        .min(1, 'Name is required')
        .max(100, 'At most 100 characters'),
      slug: slugSchema,
      issuerUrl: z
        .string()
        .trim()
        .refine(isSecureUrl, { error: SECURE_URL_MESSAGE }),
      clientId: z
        .string()
        .trim()
        .min(1, 'Client id is required')
        .max(256, 'At most 256 characters'),
      clientSecret: z.string(),
      scopes: z.array(z.string().min(1)).min(1, 'Add at least one scope'),
      trustEmail: z.boolean(),
      accountLinking: z.boolean(),
      enabled: z.boolean(),
    })
    .superRefine((value, ctx) => {
      if (reserved.includes(value.slug)) {
        ctx.addIssue({
          code: 'custom',
          path: ['slug'],
          message: 'This slug is used by a built-in provider.',
        });
      }
      if (!isEdit && !value.clientSecret.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['clientSecret'],
          message: 'Client secret is required',
        });
      }
    });

export type ConnectionFormValues = z.output<
  ReturnType<typeof connectionFormSchema>
>;

export const connectionToFormValues = (
  connection?: OAuthConnection
): ConnectionFormValues => ({
  displayName: connection?.displayName ?? '',
  slug: connection?.slug ?? '',
  issuerUrl: connection?.issuerUrl ?? '',
  clientId: connection?.clientId ?? '',
  clientSecret: '',
  scopes: connection?.scopes ?? DEFAULT_CONNECTION_SCOPES,
  trustEmail: connection?.trustEmail ?? false,
  accountLinking: connection?.accountLinking ?? false,
  enabled: connection?.enabled ?? true,
});

export const connectionInputFromForm = (
  values: ConnectionFormValues
): OAuthConnectionInput => {
  const { clientSecret, ...rest } = values;
  return {
    ...rest,
    displayName: values.displayName.trim(),
    clientId: values.clientId.trim(),
    type: 'conduit',
    clientSecret: clientSecret.trim(),
  };
};

/**
 * Only the fields that changed: the issuer URL is refused once users are linked, so an
 * untouched one must not be sent. A blank secret keeps the stored one.
 */
export const connectionUpdateFromForm = (
  values: ConnectionFormValues,
  connection: OAuthConnection
): Partial<Omit<OAuthConnectionInput, 'slug' | 'type'>> => {
  const {
    slug: _slug,
    type: _type,
    ...input
  } = connectionInputFromForm(values);
  const patch: Record<string, unknown> = {};
  for (const key of Object.keys(input) as (keyof typeof input)[]) {
    if (key === 'clientSecret') {
      if (input.clientSecret) patch.clientSecret = input.clientSecret;
    } else if (JSON.stringify(input[key]) !== JSON.stringify(connection[key])) {
      patch[key] = input[key];
    }
  }
  return patch;
};

/** Where the remote Conduit must redirect to; the backend returns it once saved. */
export const expectedCallbackUrl = (
  hostUrl: string | undefined,
  slug: string
): string | undefined =>
  hostUrl && slug
    ? `${hostUrl.replace(/\/+$/, '')}/hook/authentication/conduit/${slug}`
    : undefined;

/** Realms (any state) whose strategies allow the connection, by connection id. */
export function countRealmsAllowingConnection(
  realms: ReadonlyArray<Pick<Realm, 'settings'>>
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { settings } of realms) {
    for (const { connection } of settings?.strategies?.connections ?? []) {
      counts.set(connection, (counts.get(connection) ?? 0) + 1);
    }
  }
  return counts;
}
