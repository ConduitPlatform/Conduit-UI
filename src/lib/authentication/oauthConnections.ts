import { z } from 'zod';
import { OAUTH_PROVIDER_KEYS, type Realm } from '@/lib/models/Realm';
import type { OAuthConnection, OAuthConnectionInput } from '@/lib/models/OAuth';
import { suggestRealmSlug } from '@/lib/authentication/realms';

/** Pure logic of the Conduit OAuth connections UI. No React, no I/O. */

export const DEFAULT_CONNECTION_SCOPES = ['openid', 'profile', 'email'];

export const CONNECTION_SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Built-in provider keys a connection slug must not shadow. */
export const reservedConnectionSlugs = (
  strategyKeys: readonly string[]
): string[] => [...new Set([...OAUTH_PROVIDER_KEYS, ...strategyKeys])];

export const connectionSlugFromName = suggestRealmSlug;

export const connectionSlugError = (
  slug: string,
  reserved: readonly string[]
): string | undefined => {
  if (!CONNECTION_SLUG_PATTERN.test(slug) || slug.length < 2) {
    return 'Use at least 2 characters: lowercase letters, digits and hyphens.';
  }
  if (reserved.includes(slug)) {
    return 'This slug is used by a built-in provider.';
  }
  return undefined;
};

export const connectionFormSchema = (reserved: readonly string[]) =>
  z
    .object({
      displayName: z.string().trim().min(1, 'Name is required'),
      slug: z.string(),
      issuerUrl: z.url('Enter a valid issuer URL'),
      clientId: z.string().trim().min(1, 'Client id is required'),
      clientSecret: z.string(),
      scopes: z.array(z.string().min(1)),
      trustEmail: z.boolean(),
      accountLinking: z.boolean(),
      enabled: z.boolean(),
    })
    .superRefine((value, ctx) => {
      const error = connectionSlugError(value.slug, reserved);
      if (error)
        ctx.addIssue({ code: 'custom', path: ['slug'], message: error });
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

/** A blank secret is left out: on edit it keeps the stored one. */
export const connectionInputFromForm = (
  values: ConnectionFormValues
): OAuthConnectionInput => {
  const { clientSecret, slug, ...rest } = values;
  return {
    ...rest,
    displayName: values.displayName.trim(),
    clientId: values.clientId.trim(),
    slug,
    type: 'conduit',
    ...(clientSecret.trim() ? { clientSecret: clientSecret.trim() } : {}),
  };
};

export const connectionUpdateFromForm = (values: ConnectionFormValues) => {
  const { slug: _slug, type: _type, ...body } = connectionInputFromForm(values);
  return body;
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
