import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OAuthClient, RealmOAuthServerSettings } from '@/lib/models/OAuth';

vi.mock('@/lib/hooks/use-toast', () => ({ toast: vi.fn() }));

const api = vi.hoisted(() => ({
  getOAuthClients: vi.fn(),
  createOAuthClient: vi.fn(),
  updateOAuthClient: vi.fn(),
  deleteOAuthClient: vi.fn(),
  rotateOAuthClientSecret: vi.fn(),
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
    render(<OAuthServerCard realm="t1" settings={settings} onSave={vi.fn()} />);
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
      <OAuthServerCard realm="t1" settings={settings} onSave={onSave} />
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
    render(<OAuthServerCard realm={null} settings={global} onSave={onSave} />);
    expect(screen.queryByLabelText('Allow guests')).not.toBeInTheDocument();
    expect(
      screen.getByText(/only users without a home realm/)
    ).toBeInTheDocument();
  });

  it('creates an application and shows the secret once', async () => {
    api.createOAuthClient.mockResolvedValue(
      ok({
        client: { ...client, _id: 'c2', name: 'Mobile' },
        clientSecret: 's3cret',
      })
    );
    render(<OAuthServerCard realm="t1" settings={settings} onSave={vi.fn()} />);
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
});
