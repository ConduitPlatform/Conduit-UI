import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StorageSettings } from '@/lib/models/storage';

const api = vi.hoisted(() => ({ patchStorageSettings: vi.fn() }));
vi.mock('@/lib/api/storage', () => api);
vi.mock('@/components/providers/AlertProvider', () => ({
  useAlerts: () => ({ addAlert: vi.fn() }),
}));
vi.mock('@/lib/hooks/use-toast', () => ({
  toast: vi.fn(() => ({ id: 't', dismiss: vi.fn(), update: vi.fn() })),
}));

import { Settings } from '@/components/storage/settings/settings';

const config = (overrides: Partial<StorageSettings> = {}): StorageSettings =>
  ({
    active: true,
    provider: 'local',
    authorization: { enabled: false },
    defaultContainer: 'conduit',
    allowContainerCreation: true,
    suffixOnNameConflict: false,
    enforceFileOwnership: true,
    legacyUnownedFileAccess: 'authenticated',
    privateFileReadAccess: 'authenticated',
    maxFileSize: 52428800,
    google: { serviceAccountKeyPath: '', serviceAccountKeyJson: '' },
    azure: { connectionString: '' },
    aws: { accessKeyId: '', secretAccessKey: '' },
    aliyun: { region: '', accessKeyId: '', accessKeySecret: '' },
    local: { storagePath: '/storage' },
    ...overrides,
  }) as StorageSettings;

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
  Element.prototype.releasePointerCapture = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  api.patchStorageSettings.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const renderSettings = (data: StorageSettings) =>
  render(<Settings data={data} authzAvailable={false} />);

const submit = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
  await waitFor(() =>
    expect(api.patchStorageSettings).toHaveBeenCalledTimes(1)
  );
  return api.patchStorageSettings.mock.calls[0][0] as Record<string, unknown>;
};

const pick = (trigger: HTMLElement, option: string) => {
  fireEvent.keyDown(trigger, { key: 'Enter' });
  fireEvent.keyDown(screen.getByRole('option', { name: option }), {
    key: 'Enter',
  });
};

describe('Storage file access settings', () => {
  it('renders the access settings and shows the size in MB', () => {
    renderSettings(config());
    expect(
      screen.getByRole('switch', { name: /Enforce File Ownership/ })
    ).toBeChecked();
    expect(
      screen.getByRole('combobox', { name: 'Private File Read Access' })
    ).toHaveTextContent('Any authenticated user');
    expect(
      screen.getByRole('combobox', { name: 'Legacy File Access' })
    ).toHaveTextContent('Any authenticated user');
    expect(screen.getByLabelText('Max File Size (MB)')).toHaveValue(50);
    expect(
      screen.getByText(/cloud upload URLs require a declared file size/)
    ).toBeInTheDocument();
  });

  it('saves edited values and converts the size back to bytes', async () => {
    renderSettings(config());
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    pick(
      screen.getByRole('combobox', { name: 'Private File Read Access' }),
      'Owner only'
    );
    pick(
      screen.getByRole('combobox', { name: 'Legacy File Access' }),
      'No client access'
    );
    fireEvent.click(
      screen.getByRole('switch', { name: /Enforce File Ownership/ })
    );
    fireEvent.change(screen.getByLabelText('Max File Size (MB)'), {
      target: { value: '10.5' },
    });
    const body = await submit();
    expect(body).toEqual(
      expect.objectContaining({
        enforceFileOwnership: false,
        privateFileReadAccess: 'owner',
        legacyUnownedFileAccess: 'deny',
        maxFileSize: 11010048,
      })
    );
    expect(body).not.toHaveProperty('maxFileSizeMb');
  });

  it('round-trips an untouched byte size exactly', async () => {
    renderSettings(config({ maxFileSize: 1000000 }));
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const body = await submit();
    expect(body.maxFileSize).toBe(1000000);
  });

  it('uses the backend defaults when the config omits the keys', async () => {
    renderSettings(
      config({
        enforceFileOwnership: undefined,
        legacyUnownedFileAccess: undefined,
        privateFileReadAccess: undefined,
        maxFileSize: undefined,
      })
    );
    expect(screen.getByLabelText('Max File Size (MB)')).toHaveValue(50);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const body = await submit();
    expect(body).toEqual(
      expect.objectContaining({
        enforceFileOwnership: true,
        legacyUnownedFileAccess: 'authenticated',
        privateFileReadAccess: 'authenticated',
        maxFileSize: 52428800,
      })
    );
  });
});
