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
import { MicrosoftConfigForm } from '@/components/authentication/strategies/settingsConfig/oAuth/microsoftConfig';

type Data = ComponentProps<typeof MicrosoftConfigForm>['data'];

const base = {
  enabled: true,
  accountLinking: true,
  clientId: 'id',
  clientSecret: 'secret',
  redirect_uri: 'https://x.test/cb',
  tenantId: 'common',
};

function renderForm(data: Data) {
  const onSubmit = vi.fn();
  render(
    <MicrosoftConfigForm
      name="Microsoft"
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
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('MicrosoftConfigForm trustEmail', () => {
  it('renders the switch and saves the toggled value', async () => {
    const onSubmit = renderForm({ ...base, trustEmail: false });
    const toggle = screen.getByRole('switch', { name: 'Trust email' });
    expect(toggle).not.toBeChecked();
    expect(
      screen.getByText(/Always on when a tenant ID is set/)
    ).toBeInTheDocument();
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual(
      expect.objectContaining({ tenantId: 'common', trustEmail: true })
    );
  });

  it('hides the switch and sends no key for a backend that predates it', async () => {
    const onSubmit = renderForm(base);
    expect(
      screen.queryByRole('switch', { name: 'Trust email' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('trustEmail');
  });
});
