import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { TwoFASheet } from '@/components/settings/user-settings/2FASheet';

const toast = vi.fn();
const enableTwoFA = vi.fn();

vi.mock('@/lib/hooks/use-toast', () => ({
  toast: (...args: unknown[]) => toast(...args),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/components/providers/AlertProvider', () => ({
  useAlerts: () => ({ addAlert: vi.fn() }),
}));
vi.mock('@/lib/api/settings', () => ({
  enableTwoFA: (...args: unknown[]) => enableTwoFA(...args),
  disableTwoFA: vi.fn(),
  verifyQrCodeRequest: vi.fn(),
}));

describe('TwoFASheet enable flow', () => {
  beforeAll(() => {
    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  afterEach(() => {
    cleanup();
    toast.mockReset();
    enableTwoFA.mockReset();
  });

  const openPrompt = () => {
    render(<TwoFASheet hasTwoFa={false} />);
    fireEvent.click(screen.getByRole('switch'));
  };

  it('asks for the password without a code field before enabling', async () => {
    openPrompt();
    expect(await screen.findByLabelText('Current password')).toBeVisible();
    expect(screen.queryByLabelText('Authenticator code')).toBeNull();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    expect(enableTwoFA).not.toHaveBeenCalled();
  });

  it('sends the password and shows the QR step on success', async () => {
    enableTwoFA.mockResolvedValue({
      ok: true,
      data: 'data:image/png;base64,AAA',
    });
    openPrompt();
    fireEvent.change(await screen.findByLabelText('Current password'), {
      target: { value: 'pw' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() => expect(enableTwoFA).toHaveBeenCalledWith('pw'));
    expect(await screen.findByAltText('qrCode')).toBeInTheDocument();
    expect(screen.queryByLabelText('Current password')).toBeNull();
  });

  it('shows the reauth error and stays on the prompt', async () => {
    enableTwoFA.mockResolvedValue({
      ok: false,
      code: 'ADMIN_REAUTH_FAILED',
      message: 'Re-auth failed',
    });
    openPrompt();
    fireEvent.change(await screen.findByLabelText('Current password'), {
      target: { value: 'bad' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: 'destructive',
          description: 'The password or authenticator code is incorrect.',
        })
      )
    );
    expect(screen.getByLabelText('Current password')).toBeInTheDocument();
  });

  it('clears the password when the prompt is cancelled', async () => {
    openPrompt();
    fireEvent.change(await screen.findByLabelText('Current password'), {
      target: { value: 'pw' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() =>
      expect(screen.queryByLabelText('Current password')).toBeNull()
    );
    fireEvent.click(screen.getByRole('switch'));
    expect(await screen.findByLabelText('Current password')).toHaveValue('');
  });
});
