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
import type { OAuthClient, RealmOAuthServerSettings } from '@/lib/models/OAuth';

const toast = vi.hoisted(() => vi.fn());
vi.mock('@/lib/hooks/use-toast', () => ({ toast }));

const api = vi.hoisted(() => ({
  getOAuthClients: vi.fn(),
  createOAuthClient: vi.fn(),
  updateOAuthClient: vi.fn(),
  deleteOAuthClient: vi.fn(),
  rotateOAuthClientSecret: vi.fn(),
  resetOAuthIssuer: vi.fn(),
  rotateOidcSigningKeys: vi.fn(),
}));
vi.mock('@/lib/api/authentication/oauth', () => api);

import { OAuthServerCard } from '@/components/authentication/oauthServer/OAuthServerCard';

const ok = <T,>(data: T) => ({ ok: true as const, data });

const settings: RealmOAuthServerSettings = {
  enabled: true,
  issuer: 'https://conduit.example.com/acme',
  loginUrl: 'https://login.example.com',
  consentMode: 'always',
  allowedScopes: ['openid', 'profile', 'email'],
  accessTokenLifetime: 3600,
  refreshTokenLifetime: 86400,
  offlineAccess: false,
  allowGuests: false,
};

const client: OAuthClient = {
  _id: 'c1',
  realm: 't1',
  clientId: 'abc123',
  name: 'Portal',
  type: 'confidential',
  redirectUris: ['https://app.example.com/cb'],
  allowedScopes: ['openid'],
  tokenEndpointAuthMethod: 'client_secret_basic',
  firstParty: true,
  requirePkce: true,
  disabled: false,
  createdAt: '',
  updatedAt: '',
};

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  api.getOAuthClients.mockResolvedValue(ok({ clients: [client], count: 1 }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('OAuthServerCard', () => {
  it('shows the issuer, the discovery URL and the applications', async () => {
    render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    expect(
      screen.getByText('https://conduit.example.com/acme')
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'https://conduit.example.com/acme/.well-known/openid-configuration'
      )
    ).toBeInTheDocument();
    expect(await screen.findByText('Portal')).toBeInTheDocument();
    expect(screen.getByText('First-party')).toBeInTheDocument();
    expect(api.getOAuthClients).toHaveBeenCalledWith('t1');
  });

  it('hints at the issuer and hides applications while disabled', () => {
    render(
      <OAuthServerCard
        realm="t1"
        settings={{ ...settings, enabled: false, issuer: undefined }}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    expect(
      screen.getByText(/appear here once the server is/)
    ).toBeInTheDocument();
    expect(screen.queryByText('OAuth applications')).not.toBeInTheDocument();
    expect(api.getOAuthClients).not.toHaveBeenCalled();
  });

  it('refuses to enable without a login URL', async () => {
    const onSave = vi.fn();
    render(
      <OAuthServerCard
        realm="t1"
        settings={{ ...settings, enabled: false, loginUrl: '' }}
        onSave={onSave}
        onIssuerReset={vi.fn()}
      />
    );
    fireEvent.click(screen.getByLabelText('Enable OAuth server'));
    const save = screen.getByRole('button', { name: 'Save changes' });
    await waitFor(() => expect(save).toBeEnabled());
    fireEvent.click(save);
    expect(
      await screen.findByText(
        'A login URL is required to enable the OAuth server'
      )
    ).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves allowGuests for a realm and omits it for the global issuer', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { unmount } = render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={onSave}
        onIssuerReset={vi.fn()}
      />
    );
    fireEvent.click(screen.getByLabelText('Allow guests'));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0]).toMatchObject({ allowGuests: true });
    unmount();

    const { allowGuests: _guests, ...global } = settings;
    render(
      <OAuthServerCard
        realm={null}
        settings={global}
        onSave={onSave}
        onIssuerReset={vi.fn()}
      />
    );
    expect(screen.queryByLabelText('Allow guests')).not.toBeInTheDocument();
    expect(
      screen.getByText(/only users without a home realm/)
    ).toBeInTheDocument();
  });

  it('sends only the changed fields and never the type when editing an application', async () => {
    api.updateOAuthClient.mockResolvedValue(
      ok({ ...client, name: 'Portal 2' })
    );
    render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    await screen.findByText('Portal');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Portal' }));
    fireEvent.change(await screen.findByLabelText('Name'), {
      target: { value: 'Portal 2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(api.updateOAuthClient).toHaveBeenCalledTimes(1));
    expect(api.updateOAuthClient).toHaveBeenCalledWith('t1', 'c1', {
      name: 'Portal 2',
    });
    expect(await screen.findByText('Portal 2')).toBeInTheDocument();
  });

  it('reports a failed delete as such', async () => {
    api.deleteOAuthClient.mockResolvedValue({
      ok: false,
      code: 'INTERNAL',
      message: 'boom',
    });
    render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    await screen.findByText('Portal');
    fireEvent.click(screen.getByRole('button', { name: 'Delete Portal' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Failed to delete application' })
      )
    );
    expect(screen.getByText('Portal')).toBeInTheDocument();
  });

  it('warns that turning the server off revokes the applications', async () => {
    render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    await screen.findByText('Portal');
    expect(screen.queryByText(/grants are revoked/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Enable OAuth server'));
    expect(await screen.findByText(/grants are revoked/)).toBeInTheDocument();
  });

  it('notes when only some applications are shown', async () => {
    api.getOAuthClients.mockResolvedValue(
      ok({ clients: [client], count: 140 })
    );
    render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    expect(
      await screen.findByText('Showing 1 of 140 applications.')
    ).toBeInTheDocument();
  });

  it('only offers the scopes the issuer allows', async () => {
    render(
      <OAuthServerCard
        realm="t1"
        settings={{ ...settings, allowedScopes: ['openid'] }}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    await screen.findByText('Portal');
    fireEvent.click(screen.getByRole('button', { name: /Create application/ }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByLabelText('openid')).toBeInTheDocument();
    expect(within(dialog).queryByLabelText('profile')).not.toBeInTheDocument();
  });

  it('creates an application and shows the secret once', async () => {
    api.createOAuthClient.mockResolvedValue(
      ok({
        client: { ...client, _id: 'c2', name: 'Mobile' },
        clientSecret: 's3cret',
      })
    );
    render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    await screen.findByText('Portal');
    fireEvent.click(screen.getByRole('button', { name: /Create application/ }));
    fireEvent.change(await screen.findByLabelText('Name'), {
      target: { value: 'Mobile' },
    });
    const uris = screen.getByPlaceholderText(/Type a redirect URI/);
    fireEvent.change(uris, { target: { value: 'https://m.example.com/cb' } });
    fireEvent.keyDown(uris, { key: 'Enter' });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(api.createOAuthClient).toHaveBeenCalledTimes(1));
    expect(api.createOAuthClient).toHaveBeenCalledWith('t1', {
      name: 'Mobile',
      type: 'confidential',
      redirectUris: ['https://m.example.com/cb'],
      allowedScopes: ['openid', 'profile', 'email'],
      tokenEndpointAuthMethod: 'client_secret_basic',
      firstParty: false,
    });
    expect(await screen.findByText('s3cret')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: "I've copied it" }));
    await waitFor(() =>
      expect(screen.queryByText('s3cret')).not.toBeInTheDocument()
    );
  });

  it('resets the issuer after a warning and refreshes the card', async () => {
    api.resetOAuthIssuer.mockResolvedValue(
      ok({
        issuer: 'https://new.example.com/acme',
        previousIssuer: settings.issuer,
        revokedGrants: 3,
      })
    );
    const onIssuerReset = vi.fn();
    render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={onIssuerReset}
      />
    );
    expect(
      screen.queryByRole('button', { name: 'Rotate OIDC signing keys' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset issuer' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(
      within(dialog).getByText(/revoked even if the host URL has not changed/)
    ).toBeInTheDocument();
    expect(api.resetOAuthIssuer).not.toHaveBeenCalled();
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Reset issuer' })
    );
    await waitFor(() => expect(onIssuerReset).toHaveBeenCalledTimes(1));
    expect(api.resetOAuthIssuer).toHaveBeenCalledWith('t1');
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({
        description:
          'New issuer https://new.example.com/acme. 3 grants revoked.',
      })
    );
  });

  it('keeps the card as is when the reset fails', async () => {
    api.resetOAuthIssuer.mockResolvedValue({
      ok: false,
      code: 'OAUTH_ISSUER_HOST_INVALID',
      message: 'The router hostUrl must be a public URL',
    });
    const onIssuerReset = vi.fn();
    render(
      <OAuthServerCard
        realm={null}
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={onIssuerReset}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reset issuer' }));
    fireEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Reset issuer',
      })
    );
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({ variant: 'destructive' })
      )
    );
    expect(api.resetOAuthIssuer).toHaveBeenCalledWith(null);
    expect(onIssuerReset).not.toHaveBeenCalled();
  });

  it('says so when the reset leaves the issuer unchanged', async () => {
    api.resetOAuthIssuer.mockResolvedValue(
      ok({
        issuer: settings.issuer,
        previousIssuer: settings.issuer,
        revokedGrants: 1,
      })
    );
    render(
      <OAuthServerCard
        realm={null}
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reset issuer' }));
    fireEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Reset issuer',
      })
    );
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'The issuer is unchanged. 1 grant revoked.',
        })
      )
    );
  });

  it('tells the user to reload when the refresh after a reset fails', async () => {
    api.resetOAuthIssuer.mockResolvedValue(
      ok({
        issuer: 'https://n.example.com',
        previousIssuer: 'x',
        revokedGrants: 0,
      })
    );
    render(
      <OAuthServerCard
        realm="t1"
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn().mockRejectedValue(new Error('boom'))}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reset issuer' }));
    fireEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Reset issuer',
      })
    );
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({
          title:
            'Issuer reset, but the settings could not be reloaded. Reload the page.',
        })
      )
    );
  });

  it('offers key rotation on the global card before any issuer exists', async () => {
    api.rotateOidcSigningKeys.mockResolvedValue({
      ok: false,
      code: 'OAUTH_SERVER_NOT_APPLICABLE',
      message: 'no keys',
    });
    render(
      <OAuthServerCard
        realm={null}
        settings={{ ...settings, issuer: undefined }}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    expect(
      screen.queryByRole('button', { name: 'Reset issuer' })
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'Rotate OIDC signing keys' })
    );
    fireEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Rotate',
      })
    );
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'No signing keys yet. Enable an OAuth server first.',
        })
      )
    );
  });

  it('hides the issuer actions of a realm until it has an issuer', () => {
    render(
      <OAuthServerCard
        realm="t1"
        settings={{ ...settings, issuer: undefined }}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    expect(
      screen.queryByRole('button', { name: 'Reset issuer' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Rotate OIDC signing keys' })
    ).not.toBeInTheDocument();
  });

  it('rotates the shared signing keys from the global card only', async () => {
    api.rotateOidcSigningKeys.mockResolvedValue(
      ok({ kid: 'key-2', previousKid: 'key-1' })
    );
    render(
      <OAuthServerCard
        realm={null}
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Rotate OIDC signing keys' })
    );
    fireEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Rotate',
      })
    );
    await waitFor(() =>
      expect(api.rotateOidcSigningKeys).toHaveBeenCalledWith(false)
    );
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'OIDC signing keys rotated' })
    );
  });

  it('offers to force a rotation while the previous key is active', async () => {
    api.rotateOidcSigningKeys
      .mockResolvedValueOnce({
        ok: false,
        code: 'PREVIOUS_SIGNING_KEY_ACTIVE',
        message: 'previous key active',
      })
      .mockResolvedValueOnce(ok({ kid: 'key-3', previousKid: 'key-2' }));
    render(
      <OAuthServerCard
        realm={null}
        settings={settings}
        onSave={vi.fn()}
        onIssuerReset={vi.fn()}
      />
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Rotate OIDC signing keys' })
    );
    fireEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Rotate',
      })
    );
    fireEvent.click(
      await screen.findByRole('button', { name: 'Rotate anyway' })
    );
    await waitFor(() =>
      expect(api.rotateOidcSigningKeys).toHaveBeenLastCalledWith(true)
    );
  });
});
