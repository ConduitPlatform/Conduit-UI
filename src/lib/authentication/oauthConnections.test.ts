import { describe, expect, it } from 'vitest';
import {
  connectionFormSchema,
  connectionInputFromForm,
  connectionToFormValues,
  connectionUpdateFromForm,
  countRealmsAllowingConnection,
  expectedCallbackUrl,
  reservedConnectionSlugs,
} from '@/lib/authentication/oauthConnections';
import { suggestRealmSlug } from '@/lib/authentication/realms';
import type { OAuthConnection } from '@/lib/models/OAuth';
import type { Realm } from '@/lib/models/Realm';

const reserved = reservedConnectionSlugs(['local', 'magic_link', 'google']);

const valid = {
  ...connectionToFormValues(),
  displayName: 'Acme SSO',
  slug: 'acme-sso',
  issuerUrl: 'https://auth.acme.test/hook/authentication/oidc/acme',
  clientId: 'conduit-ui',
  clientSecret: 's3cret',
};

const schema = connectionFormSchema(reserved, false);
const editSchema = connectionFormSchema(reserved, true);

describe('connection slug', () => {
  it('is derived from the display name', () => {
    expect(suggestRealmSlug('Acme SSO!')).toBe('acme-sso');
  });

  it.each(['Acme', 'a', 'acme_sso', '-acme'])('rejects %s', slug => {
    expect(schema.safeParse({ ...valid, slug }).success).toBe(false);
  });

  it('rejects built-in provider keys', () => {
    for (const slug of ['github', 'google', 'conduit', 'jwks', 'magic-link']) {
      expect(schema.safeParse({ ...valid, slug }).success).toBe(false);
    }
  });

  it('accepts a URL-safe slug', () => {
    expect(schema.safeParse(valid).success).toBe(true);
  });
});

describe('connection form', () => {
  it('defaults scopes and leaves trust and linking off', () => {
    expect(connectionToFormValues()).toMatchObject({
      scopes: ['openid', 'profile', 'email'],
      trustEmail: false,
      accountLinking: false,
      enabled: true,
    });
  });

  it('requires a secret on create and lets an edit leave it blank', () => {
    const blank = { ...valid, clientSecret: '  ' };
    expect(schema.safeParse(blank).success).toBe(false);
    expect(editSchema.safeParse(blank).success).toBe(true);
  });

  it.each([
    ['https://auth.acme.test/hook/authentication/oidc', true],
    ['http://localhost:3000/hook/authentication/oidc', true],
    ['http://auth.acme.test/hook/authentication/oidc', false],
    ['auth.acme.test', false],
  ])('issuer URL %s is valid: %s', (issuerUrl, ok) => {
    expect(schema.safeParse({ ...valid, issuerUrl }).success).toBe(ok);
  });

  it('needs at least one scope', () => {
    expect(schema.safeParse({ ...valid, scopes: [] }).success).toBe(false);
  });

  it('trims the secret on create', () => {
    expect(
      connectionInputFromForm({ ...valid, clientSecret: ' s3cret ' })
    ).toMatchObject({ clientSecret: 's3cret', type: 'conduit' });
  });
});

describe('connectionUpdateFromForm', () => {
  const connection = {
    ...valid,
    _id: 'c1',
    type: 'conduit',
    hasClientSecret: true,
  } as unknown as OAuthConnection;
  const form = connectionToFormValues(connection);

  it('is empty when nothing changed', () => {
    expect(connectionUpdateFromForm(form, connection)).toEqual({});
  });

  it('sends only the changed fields, never slug, type or an untouched issuer', () => {
    const body = connectionUpdateFromForm(
      { ...form, clientId: 'ui-2', clientSecret: ' new ' },
      connection
    );
    expect(body).toEqual({ clientId: 'ui-2', clientSecret: 'new' });
  });

  it('sends the issuer URL when it changed', () => {
    expect(
      connectionUpdateFromForm(
        { ...form, issuerUrl: 'https://other.test/hook/authentication/oidc' },
        connection
      )
    ).toEqual({ issuerUrl: 'https://other.test/hook/authentication/oidc' });
  });
});

describe('expectedCallbackUrl', () => {
  it('builds the hook URL from the host and slug', () => {
    expect(expectedCallbackUrl('https://conduit.test/', 'acme')).toBe(
      'https://conduit.test/hook/authentication/conduit/acme'
    );
  });

  it('is undefined without a host or slug', () => {
    expect(expectedCallbackUrl(undefined, 'acme')).toBeUndefined();
    expect(expectedCallbackUrl('https://conduit.test', '')).toBeUndefined();
  });
});

describe('countRealmsAllowingConnection', () => {
  const realm = (connections?: Array<{ connection: string }>) =>
    ({ settings: { strategies: { connections } } }) as unknown as Realm;

  it('counts realms per connection id', () => {
    const counts = countRealmsAllowingConnection([
      realm([{ connection: 'c1' }, { connection: 'c2' }]),
      realm([{ connection: 'c1' }]),
      realm(undefined),
    ]);
    expect(counts.get('c1')).toBe(2);
    expect(counts.get('c2')).toBe(1);
    expect(counts.get('c3')).toBeUndefined();
  });
});
