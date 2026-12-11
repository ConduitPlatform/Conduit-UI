import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { CreateTokenDialog } from '@/components/settings/api-tokens/CreateTokenDialog';

const toast = vi.fn();
const createApiToken = vi.fn();

vi.mock('@/lib/hooks/use-toast', () => ({
  useToast: () => ({ toast: (...args: unknown[]) => toast(...args) }),
}));

vi.mock('@/lib/api/api-tokens', () => ({
  createApiToken: (...args: unknown[]) => createApiToken(...args),
}));

function renderDialog(
  hasTwoFa: boolean,
  onSuccess = vi.fn(),
  onOpenChange: (open: boolean) => void = () => {}
) {
  render(
    <CreateTokenDialog
      open
      onOpenChange={onOpenChange}
      onSuccess={onSuccess}
      hasTwoFa={hasTwoFa}
    />
  );
  return onSuccess;
}

function fill(values: { name?: string; password?: string; code?: string }) {
  if (values.name !== undefined)
    fireEvent.change(screen.getByLabelText('Token Name'), {
      target: { value: values.name },
    });
  if (values.password !== undefined)
    fireEvent.change(screen.getByLabelText('Current password'), {
      target: { value: values.password },
    });
  if (values.code !== undefined)
    fireEvent.change(screen.getByLabelText('Authenticator code'), {
      target: { value: values.code },
    });
}

describe('CreateTokenDialog', () => {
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
    createApiToken.mockReset();
  });

  it('defaults to 90 days and offers no never-expires option', () => {
    renderDialog(false);
    expect(screen.getByRole('combobox')).toHaveTextContent('90 days');
    expect(screen.queryByText('Never')).not.toBeInTheDocument();
  });

  it('sends the password without a code when 2FA is off', async () => {
    createApiToken.mockResolvedValue({
      ok: true,
      data: { id: '1', token: 'cdt_x' },
    });
    const onSuccess = renderDialog(false);
    expect(screen.queryByLabelText('Authenticator code')).toBeNull();

    fill({ name: 'CI', password: 'pw' });
    fireEvent.click(screen.getByRole('button', { name: 'Create Token' }));

    await waitFor(() =>
      expect(createApiToken).toHaveBeenCalledWith({
        name: 'CI',
        expiresInDays: 90,
        password: 'pw',
      })
    );
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
  });

  it('requires a 6-digit code when 2FA is on and sends it', async () => {
    createApiToken.mockResolvedValue({
      ok: true,
      data: { id: '1', token: 'cdt_x' },
    });
    renderDialog(true);
    const submit = screen.getByRole('button', { name: 'Create Token' });

    fill({ name: 'CI', password: 'pw', code: '123' });
    expect(submit).toBeDisabled();

    fill({ code: '123456' });
    expect(submit).toBeEnabled();
    fireEvent.click(submit);

    await waitFor(() =>
      expect(createApiToken).toHaveBeenCalledWith({
        name: 'CI',
        expiresInDays: 90,
        password: 'pw',
        code: '123456',
      })
    );
  });

  it('shows the API error, clears the code and keeps the password', async () => {
    createApiToken.mockResolvedValue({
      ok: false,
      code: 'ADMIN_REAUTH_FAILED',
      message: 'Re-auth failed',
    });
    const onSuccess = renderDialog(true);
    fill({ name: 'CI', password: 'pw', code: '123456' });
    fireEvent.click(screen.getByRole('button', { name: 'Create Token' }));

    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'The password or authenticator code is incorrect.',
          variant: 'destructive',
        })
      )
    );
    expect(onSuccess).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Authenticator code')).toHaveValue('');
    expect(screen.getByLabelText('Current password')).toHaveValue('pw');
  });

  it('clears the entered fields when the dialog is closed', () => {
    const onOpenChange = vi.fn();
    renderDialog(true, vi.fn(), onOpenChange);
    fill({ name: 'CI', password: 'pw', code: '123456' });

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByLabelText('Token Name')).toHaveValue('');
    expect(screen.getByLabelText('Current password')).toHaveValue('');
    expect(screen.getByLabelText('Authenticator code')).toHaveValue('');
    expect(screen.getByRole('combobox')).toHaveTextContent('90 days');
  });
});
