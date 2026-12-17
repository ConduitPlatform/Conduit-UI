import { describe, expect, it } from 'vitest';
import {
  connectionFormSchema,
  connectionInputFromForm,
  connectionSlugFromName,
  connectionToFormValues,
  connectionUpdateFromForm,
  countRealmsAllowingConnection,
  expectedCallbackUrl,
  reservedConnectionSlugs,
} from '@/lib/authentication/oauthConnections';
import type { Realm } from '@/lib/models/Realm';

const reserved = reservedConnectionSlugs(['local', 'magic_link', 'google']);

const valid = {
  ...connectionToFormValues(),
  displayName: 'Acme SSO',
  slug: 'acme-sso',
  issuerUrl: 'https://auth.acme.test/hook/authentication/oidc/acme',
  clientId: 'conduit-ui',
};

describe('connection slug', () => {
  it('is derived from the display name', () => {
    expect(connectionSlugFromName('Acme SSO!')).toBe('acme-sso');
  });

  it.each(['Acme', 'a', 'acme_sso', '-acme', 'acme--sso'])(
    'rejects %s',
    slug => {
      expect(
        connectionFormSchema(reserved).safeParse({ ...valid, slug }).success
      ).toBe(false);
    }
  );

  it('rejects built-in provider keys and strategy keys', () => {
    for (const slug of ['github', 'google', 'local', 'magic_link']) {
      expect(
        connectionFormSchema(reserved).safeParse({ ...valid, slug }).success
      ).toBe(false);
    }
  });

  it('accepts a URL-safe slug', () => {
    expect(connectionFormSchema(reserved).safeParse(valid).success).toBe(true);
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

  it('leaves a blank secret out so an edit keeps the stored one', () => {
    expect(connectionInputFromForm(valid)).not.toHaveProperty('clientSecret');
    expect(
      connectionInputFromForm({ ...valid, clientSecret: ' s3cret ' })
    ).toMatchObject({ clientSecret: 's3cret', type: 'conduit' });
  });

  it('never sends slug or type on update', () => {
    const body = connectionUpdateFromForm(valid);
    expect(body).not.toHaveProperty('slug');
    expect(body).not.toHaveProperty('type');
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
