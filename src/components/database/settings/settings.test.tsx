import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DatabaseConfig } from '@/lib/models/database';

const api = vi.hoisted(() => ({ patchDatabaseSettings: vi.fn() }));
vi.mock('@/lib/api/database', () => api);
vi.mock('@/lib/hooks/use-toast', () => ({
  toast: vi.fn(() => ({ id: 't', dismiss: vi.fn(), update: vi.fn() })),
}));

import { Settings } from '@/components/database/settings/settings';

const config = (overrides: Partial<DatabaseConfig> = {}): DatabaseConfig => ({
  readPreference: 'primary',
  writeConcern: 'majority',
  readConcern: 'local',
  realtime: { enabled: false },
  viewCleanup: {
    enabled: true,
    cronPattern: '0 3 * * *',
    stalenessThresholdMs: 3 * 86400000,
    batchSize: 50,
  },
  cms: { maxPageSize: 100, populatableModuleSchemas: ['User'] },
  ...overrides,
});

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  api.patchDatabaseSettings.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const edit = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
const submit = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

describe('Database CMS settings', () => {
  it('renders the max page size and the populatable schemas', () => {
    render(<Settings data={config()} databaseType="MongoDB" />);
    expect(screen.getByLabelText('Max Page Size')).toHaveValue(100);
    expect(screen.getByText('Populatable module schemas')).toBeInTheDocument();
    expect(screen.getByText('User')).toBeInTheDocument();
  });

  it('saves edited cms values and keeps the rest of the view cleanup config', async () => {
    render(<Settings data={config()} databaseType="MongoDB" />);
    edit();
    fireEvent.change(screen.getByLabelText('Max Page Size'), {
      target: { value: '25' },
    });
    submit();
    await waitFor(() =>
      expect(api.patchDatabaseSettings).toHaveBeenCalledTimes(1)
    );
    expect(api.patchDatabaseSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        cms: { maxPageSize: 25, populatableModuleSchemas: ['User'] },
        viewCleanup: expect.objectContaining({ batchSize: 50 }),
      })
    );
  });

  it('uses the backend defaults when the config omits the cms block', async () => {
    render(
      <Settings data={config({ cms: undefined })} databaseType="MongoDB" />
    );
    expect(screen.getByLabelText('Max Page Size')).toHaveValue(100);
    edit();
    submit();
    await waitFor(() =>
      expect(api.patchDatabaseSettings).toHaveBeenCalledTimes(1)
    );
    expect(api.patchDatabaseSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        cms: { maxPageSize: 100, populatableModuleSchemas: [] },
      })
    );
  });

  it('rejects a page size below 1', async () => {
    const { container } = render(
      <Settings data={config()} databaseType="MongoDB" />
    );
    edit();
    fireEvent.change(screen.getByLabelText('Max Page Size'), {
      target: { value: '0' },
    });
    // The native min constraint would block a click on Submit in jsdom.
    fireEvent.submit(container.querySelector('form') as HTMLFormElement);
    expect(
      await screen.findByText('Must be at least 1 document')
    ).toBeInTheDocument();
    expect(api.patchDatabaseSettings).not.toHaveBeenCalled();
  });

  it('still offers the cms settings on a non-MongoDB deployment', () => {
    render(<Settings data={config()} databaseType="PostgreSQL" />);
    expect(screen.getByText(/only available for MongoDB/)).toBeInTheDocument();
    expect(screen.getByLabelText('Max Page Size')).toBeInTheDocument();
  });
});
