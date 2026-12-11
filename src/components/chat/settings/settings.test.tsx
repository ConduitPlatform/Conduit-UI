import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ChatSettings } from '@/lib/models/chat';

const api = vi.hoisted(() => ({ patchChatSettings: vi.fn() }));
vi.mock('@/lib/api/chat', () => api);

vi.mock('@/components/providers/AlertProvider', () => ({
  useAlerts: () => ({ addAlert: vi.fn() }),
}));
vi.mock('@/lib/hooks/use-toast', () => ({
  toast: vi.fn(() => ({ id: 't', dismiss: vi.fn(), update: vi.fn() })),
}));

import { Settings } from '@/components/chat/settings/settings';

const config = (overrides: Partial<ChatSettings> = {}) =>
  ({
    active: true,
    allowMessageDelete: true,
    allowMessageEdit: true,
    deleteEmptyRooms: true,
    auditMode: false,
    publicUserFields: ['username', 'avatar'],
    explicit_room_joins: {
      enabled: true,
      send_email: false,
      send_notification: false,
      redirect: { login_uri: '', accept_uri: '', decline_uri: '' },
    },
    ...overrides,
  }) as ChatSettings;

const renderSettings = (data: ChatSettings) =>
  render(
    <Settings
      data={data}
      emailAvailable={false}
      pushNotificationsAvailable={false}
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
  api.patchChatSettings.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('Chat public user fields', () => {
  it('renders the configured fields with their help text', () => {
    renderSettings(config());
    expect(screen.getByText('Public user fields')).toBeInTheDocument();
    expect(screen.getByText('username')).toBeInTheDocument();
    expect(screen.getByText('avatar')).toBeInTheDocument();
    expect(
      screen.getByText(/besides _id, returned when users are populated/)
    ).toBeInTheDocument();
  });

  it('saves an added field together with the explicit joins settings', async () => {
    renderSettings(config());
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    // The tag input comes before the redirect inputs.
    const [input] = screen.getAllByRole('textbox');
    fireEvent.change(input, { target: { value: 'email' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => expect(api.patchChatSettings).toHaveBeenCalledTimes(1));
    expect(api.patchChatSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        publicUserFields: ['username', 'avatar', 'email'],
        explicit_room_joins: expect.objectContaining({ enabled: true }),
      })
    );
  });

  it('falls back to the backend default when the config omits the key', async () => {
    renderSettings(config({ publicUserFields: undefined }));
    expect(screen.getByText('username')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => expect(api.patchChatSettings).toHaveBeenCalledTimes(1));
    expect(api.patchChatSettings).toHaveBeenCalledWith(
      expect.objectContaining({ publicUserFields: ['username'] })
    );
  });
});
