import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OAuthConnection } from '@/lib/models/OAuth';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh, push: vi.fn(), replace: vi.fn() }),
}));
vi.mock('@/lib/hooks/use-toast', () => ({ toast: vi.fn() }));

const api = vi.hoisted(() => ({
  createOAuthConnection: vi.fn(),
  updateOAuthConnection: vi.fn(),
  deleteOAuthConnection: vi.fn(),
  discoverOAuthIssuer: vi.fn(),
}));
vi.mock('@/lib/api/authentication/oauth', () => api);

import { ConnectionsSection } from '@/components/authentication/connections/ConnectionsSection';

const connection: OAuthConnection = {
  _id: 'c1',
  slug: 'acme-sso',
  displayName: 'Acme SSO',
  type: 'conduit',
  issuerUrl: 'https://auth.acme.test/hook/authentication/oidc/acme',
  clientId: 'ui',
  hasClientSecret: true,
  scopes: ['openid'],
  trustEmail: false,
  accountLinking: false,
  enabled: true,
  callbackUrl: 'https://conduit.test/hook/authentication/conduit/acme-sso',
  linkedUsers: 4,
  createdAt: '',
  updatedAt: '',
};

const renderSection = (
  props: Partial<Parameters<typeof ConnectionsSection>[0]> = {}
) =>
  render(
    <ConnectionsSection
      connections={[connection]}
      realmCounts={{ c1: 2 }}
      hostUrl="https://conduit.test"
      reservedSlugs={['github']}
      {...props}
    />
  );

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('ConnectionsSection', () => {
  it('lists name, issuer, status and the realms using the connection', () => {
    renderSection();
    expect(screen.getByText('Acme SSO')).toBeVisible();
    expect(screen.getByText(connection.issuerUrl)).toBeVisible();
    expect(screen.getByText('Enabled')).toBeVisible();
    expect(screen.getByText('Allowed by 2 realms')).toBeVisible();
  });

  it('adds a connection after discovering the issuer', async () => {
    api.discoverOAuthIssuer.mockResolvedValue({
      ok: true,
      data: {
        issuer: 'x',
        realm: null,
        authorizationEndpoint: 'https://r.test/authorize',
        tokenEndpoint: 'https://r.test/token',
        jwksUri: 'https://r.test/jwks',
      },
    });
    api.createOAuthConnection.mockResolvedValue({
      ok: true,
      data: connection,
    });
    renderSection({ connections: [] });
    fireEvent.click(screen.getByRole('button', { name: 'Add connection' }));

    fireEvent.change(await screen.findByLabelText('Display name'), {
      target: { value: 'Remote Conduit' },
    });
    expect(screen.getByLabelText('Slug')).toHaveValue('remote-conduit');
    expect(screen.getByLabelText('Callback URL')).toHaveValue(
      'https://conduit.test/hook/authentication/conduit/remote-conduit'
    );
    fireEvent.change(screen.getByLabelText('Issuer URL'), {
      target: { value: 'https://r.test/hook/authentication/oidc' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Discover' }));
    const result = await screen.findByTestId('discovery-result');
    expect(within(result).getByText('global')).toBeVisible();

    fireEvent.change(screen.getByLabelText('Client id'), {
      target: { value: 'ui' },
    });
    fireEvent.change(screen.getByLabelText('Client secret'), {
      target: { value: 's3cret' },
    });
    const submit = screen
      .getAllByRole('button', { name: 'Add connection' })
      .at(-1)!;
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);

    await waitFor(() => expect(api.createOAuthConnection).toHaveBeenCalled());
    expect(api.createOAuthConnection).toHaveBeenCalledWith({
      displayName: 'Remote Conduit',
      slug: 'remote-conduit',
      issuerUrl: 'https://r.test/hook/authentication/oidc',
      clientId: 'ui',
      clientSecret: 's3cret',
      scopes: ['openid', 'profile', 'email'],
      trustEmail: false,
      accountLinking: false,
      enabled: true,
      type: 'conduit',
    });
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });

  it('shows a discovery error', async () => {
    api.discoverOAuthIssuer.mockResolvedValue({
      ok: false,
      code: 'BAD_REQUEST',
      message: 'Not a Conduit issuer',
    });
    renderSection({ connections: [] });
    fireEvent.click(screen.getByRole('button', { name: 'Add connection' }));
    fireEvent.change(await screen.findByLabelText('Issuer URL'), {
      target: { value: 'https://nope.test' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Discover' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Not a Conduit issuer'
    );
  });

  it('locks the slug on edit, keeps the secret blank and omits the slug on save', async () => {
    api.updateOAuthConnection.mockResolvedValue({ ok: true, data: connection });
    renderSection();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(await screen.findByLabelText('Slug')).toBeDisabled();
    expect(screen.getByLabelText('Client secret')).toHaveValue('');
    expect(screen.getByTestId('client-secret-state')).toHaveTextContent(
      'A secret is set'
    );
    expect(screen.getByLabelText('Callback URL')).toHaveValue(
      connection.callbackUrl
    );
    fireEvent.change(screen.getByLabelText('Client id'), {
      target: { value: 'ui-2' },
    });
    const save = screen.getByRole('button', { name: 'Save changes' });
    await waitFor(() => expect(save).toBeEnabled());
    fireEvent.click(save);
    await waitFor(() => expect(api.updateOAuthConnection).toHaveBeenCalled());
    const [id, body] = api.updateOAuthConnection.mock.calls[0];
    expect(id).toBe('c1');
    expect(body).toEqual({ clientId: 'ui-2' });
  });

  it('locks the issuer URL while users are linked', async () => {
    renderSection();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(await screen.findByLabelText('Issuer URL')).toBeDisabled();
    expect(screen.getByText(/4 users are linked/)).toBeVisible();
  });

  it('allows changing the issuer URL without linked users', async () => {
    renderSection({ connections: [{ ...connection, linkedUsers: 0 }] });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(await screen.findByLabelText('Issuer URL')).toBeEnabled();
  });

  it('requires a secret to add a connection', async () => {
    renderSection({ connections: [] });
    fireEvent.click(screen.getByRole('button', { name: 'Add connection' }));
    fireEvent.change(await screen.findByLabelText('Display name'), {
      target: { value: 'Remote Conduit' },
    });
    fireEvent.change(screen.getByLabelText('Issuer URL'), {
      target: { value: 'https://r.test/hook/authentication/oidc' },
    });
    fireEvent.change(screen.getByLabelText('Client id'), {
      target: { value: 'ui' },
    });
    const secret = screen.getByLabelText('Client secret');
    fireEvent.change(secret, { target: { value: 'x' } });
    fireEvent.change(secret, { target: { value: '' } });
    expect(await screen.findByText('Client secret is required')).toBeVisible();
    expect(
      screen.getAllByRole('button', { name: 'Add connection' }).at(-1)
    ).toBeDisabled();
  });

  it('offers the issuer the remote reports when it differs from the typed one', async () => {
    api.discoverOAuthIssuer.mockResolvedValue({
      ok: true,
      data: {
        issuer: 'https://r.test/hook/authentication/oidc/acme',
        realm: 'acme',
        authorizationEndpoint: 'https://r.test/authorize',
        tokenEndpoint: 'https://r.test/token',
        jwksUri: 'https://r.test/jwks',
      },
    });
    renderSection({ connections: [] });
    fireEvent.click(screen.getByRole('button', { name: 'Add connection' }));
    fireEvent.change(await screen.findByLabelText('Issuer URL'), {
      target: { value: 'https://r.test/hook/authentication/oidc' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Discover' }));
    fireEvent.click(
      await screen.findByRole('button', { name: 'Use this issuer' })
    );
    await waitFor(() =>
      expect(screen.getByLabelText('Issuer URL')).toHaveValue(
        'https://r.test/hook/authentication/oidc/acme'
      )
    );
    expect(
      screen.queryByRole('button', { name: 'Use this issuer' })
    ).not.toBeInTheDocument();
  });

  it('leaves the linked users out of the warning when the backend omits them', async () => {
    renderSection({
      connections: [{ ...connection, linkedUsers: undefined }],
    });
    fireEvent.click(screen.getByRole('button', { name: 'Delete Acme SSO' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).not.toHaveTextContent('linked');
    expect(dialog).toHaveTextContent('2 realms allow it');
  });

  it('notes when only some connections are shown and when the list failed', () => {
    const { rerender } = renderSection({ count: 120 });
    expect(screen.getByText('Showing 1 of 120 connections.')).toBeVisible();
    rerender(
      <ConnectionsSection
        connections={[]}
        loadError="boom"
        reservedSlugs={[]}
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('boom');
    expect(screen.queryByText('No connections yet.')).not.toBeInTheDocument();
  });

  it('warns about linked users and realms before deleting', async () => {
    api.deleteOAuthConnection.mockResolvedValue({ ok: true, data: undefined });
    renderSection();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Acme SSO' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('4 users are linked');
    expect(dialog).toHaveTextContent('2 realms allow it');
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Delete connection' })
    );
    await waitFor(() =>
      expect(api.deleteOAuthConnection).toHaveBeenCalledWith('c1')
    );
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });
});
