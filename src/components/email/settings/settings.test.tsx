import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EmailSettings } from '@/lib/models/email';

const api = vi.hoisted(() => ({
  patchEmailSettings: vi.fn(),
}));
vi.mock('@/lib/api/email', () => api);
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
}));
vi.mock('@/lib/hooks/use-toast', () => ({
  toast: vi.fn(() => ({ id: 't', dismiss: vi.fn(), update: vi.fn() })),
}));

import { Settings } from '@/components/email/settings/settings';

const data: EmailSettings = {
  active: true,
  sendingDomain: 'example.com',
  transport: 'mailkube',
  transportSettings: {
    mailgun: { apiKey: '', host: '' },
    smtp: {
      port: 587,
      host: '',
      secure: false,
      ignoreTls: false,
      auth: { username: '', password: '', method: '' },
    },
    mandrill: { apiKey: '' },
    sendgrid: { apiKey: '', residency: '' },
    mailersend: { host: '', port: 587, apiKey: '' },
    amazonSes: { region: '', accessKeyId: '', secretAccessKey: '' },
    mailkube: { apiKey: '' },
  },
  storeEmails: {
    enabled: false,
    storage: { enabled: false, container: '', folder: '' },
    cleanupSettings: { enabled: false, repeat: 0, limit: 0 },
  },
};

describe('email settings', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    api.patchEmailSettings.mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('saves against a backend without Mailkube settings', async () => {
    const { mailkube: _, ...transportSettings } = data.transportSettings;
    render(
      <Settings data={{ ...data, transport: 'smtp', transportSettings }} />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(api.patchEmailSettings).toHaveBeenCalledTimes(1);
    });
    const body = api.patchEmailSettings.mock.calls[0][0];
    expect(body.transport).toBe('smtp');
    expect(body.transportSettings).not.toHaveProperty('mailkube');
  });

  it('submits a Mailkube API key', async () => {
    render(<Settings data={data} />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.change(screen.getByTitle('API KEY'), {
      target: { value: 'mk_test' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(api.patchEmailSettings).toHaveBeenCalledTimes(1);
    });
    const body = api.patchEmailSettings.mock.calls[0][0];
    expect(body.transport).toBe('mailkube');
    expect(body.transportSettings.mailkube.apiKey).toBe('mk_test');
  });
});
