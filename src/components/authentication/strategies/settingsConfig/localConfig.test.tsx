import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalConfigForm } from '@/components/authentication/strategies/settingsConfig/localConfig';

type Data = ComponentProps<typeof LocalConfigForm>['data'];

const withEmail = (overrides: Data = {}): Data => ({
  enabled: true,
  verification: {
    required: true,
    send_email: true,
    method: 'link',
    redirect_uri: 'https://app.example.test/verified',
    resend_threshold: 60000,
  },
  forgot_password_redirect_uri: '',
  username_auth_enabled: false,
  ...overrides,
});

function renderForm(data?: Data) {
  const onSubmit = vi.fn();
  render(
    <LocalConfigForm
      name="Local"
      data={data}
      onSubmit={onSubmit}
      onCancel={vi.fn()}
    />
  );
  return onSubmit;
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('LocalConfigForm verification method', () => {
  it('hides the method control until verification emails are sent', () => {
    renderForm({
      enabled: true,
      verification: {
        required: true,
        send_email: false,
        method: 'code',
        redirect_uri: '',
        resend_threshold: 60000,
      },
    });

    expect(screen.queryByText('Verification method')).not.toBeInTheDocument();
  });

  it('shows the stored method and the link redirect field', () => {
    renderForm(withEmail());

    expect(screen.getByText('Verification method')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveTextContent('Link');
    expect(
      screen.getByText(
        'Users verify their email by opening the link in the message.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('textbox', { name: 'Verification redirect URI' })
    ).toHaveValue('https://app.example.test/verified');
  });

  it('defaults a missing method to link', () => {
    renderForm({
      enabled: true,
      verification: {
        required: true,
        send_email: true,
        redirect_uri: '',
      },
    });

    expect(screen.getByRole('combobox')).toHaveTextContent('Link');
  });

  it('saves a switch from link to code and hides the redirect field', async () => {
    const onSubmit = renderForm(withEmail());

    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(await screen.findByRole('option', { name: 'Code' }));

    expect(screen.getByRole('combobox')).toHaveTextContent('Code');
    expect(
      screen.getByText(
        'Users verify their email by entering the code from the message.'
      )
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'Verification redirect URI' })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      verification: {
        method: 'code',
        redirect_uri: 'https://app.example.test/verified',
        resend_threshold: 60000,
      },
    });
  });

  it('keeps a stored code method and saves an edited resend threshold', async () => {
    const onSubmit = renderForm(
      withEmail({
        verification: {
          required: true,
          send_email: true,
          method: 'code',
          redirect_uri: 'https://app.example.test/verified',
          resend_threshold: 60000,
        },
      })
    );

    expect(screen.getByRole('combobox')).toHaveTextContent('Code');
    expect(
      screen.queryByRole('textbox', { name: 'Verification redirect URI' })
    ).not.toBeInTheDocument();

    fireEvent.change(
      screen.getByRole('spinbutton', {
        name: 'Verification Resend Threshold (ms)',
      }),
      { target: { value: '15000' } }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].verification).toEqual({
      required: true,
      send_email: true,
      method: 'code',
      redirect_uri: 'https://app.example.test/verified',
      resend_threshold: 15000,
    });
  });
});
