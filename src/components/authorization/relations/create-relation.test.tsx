import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { ResourceDefinition } from '@/lib/models/authorization';
import CreateRelationForm from './create-relation';

const api = vi.hoisted(() => ({
  createRelation: vi.fn(),
  getSchemas: vi.fn(),
  getSchemaDocs: vi.fn(),
  push: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: api.push }),
}));
vi.mock('@/lib/api/database', () => ({
  getSchemas: api.getSchemas,
  getSchemaDocs: api.getSchemaDocs,
}));
const definitions = vi.hoisted(() => ({
  User: { name: 'User', relations: {}, permissions: {} },
  Doc: { name: 'Doc', relations: { owner: ['User'] }, permissions: {} },
}));
vi.mock('@/lib/api/authorization', () => ({
  createRelation: api.createRelation,
  getResourceDefinitions: async () => ({
    resources: Object.values(definitions),
  }),
}));
// Radix Select does not open in jsdom
vi.mock('@/components/ui/select', () => ({
  Select: ({ onValueChange }: { onValueChange: (value: string) => void }) => (
    <button onClick={() => onValueChange('owner')}>pick owner</button>
  ),
  SelectContent: () => null,
  SelectItem: () => null,
  SelectTrigger: () => null,
  SelectValue: () => null,
}));

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

async function selectType(button: number, name: string) {
  fireEvent.click(screen.getAllByRole('button', { name: 'Select' })[button]);
  const dialog = await screen.findByRole('dialog');
  fireEvent.click(await within(dialog).findByLabelText(`Select ${name}`));
  fireEvent.click(within(dialog).getByRole('button', { name: 'Add Resource' }));
}

async function fillTypes() {
  api.getSchemas.mockImplementation(async ({ search }) => ({
    // The server matches a part of the name; an empty search matches everything
    schemas: [{ name: 'User' }, { name: 'DocVersion' }].filter(schema =>
      schema.name.includes(search)
    ),
  }));
  api.getSchemaDocs.mockResolvedValue({ documents: [], count: 0 });
  render(
    <CreateRelationForm
      resourceTypes={
        definitions as unknown as Record<string, ResourceDefinition>
      }
    />
  );
  await selectType(0, 'User');
  await selectType(1, 'Doc');
}

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it('offers to browse only types that have a schema', async () => {
  await fillTypes();

  await waitFor(() =>
    expect(screen.getAllByRole('button', { name: 'Browse' })).toHaveLength(1)
  );
  expect(api.getSchemas).toHaveBeenCalledWith(
    expect.objectContaining({ search: 'Doc' })
  );
  expect(api.getSchemaDocs).not.toHaveBeenCalled();
});

it('shows why a relation was not created and lets the user try again', async () => {
  api.createRelation.mockResolvedValue({
    ok: false,
    code: 'RELATION_EXISTS',
    message: 'Relation already exists',
  });
  await fillTypes();
  fireEvent.change(screen.getByLabelText('Subject ID'), {
    target: { value: 'u1' },
  });
  fireEvent.change(screen.getByLabelText('Target ID'), {
    target: { value: 'd1' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'pick owner' }));
  fireEvent.click(screen.getByRole('button', { name: 'Create Relation' }));

  expect(await screen.findByText('Relation already exists')).toBeVisible();
  expect(api.createRelation).toHaveBeenCalledWith({
    subject: 'User:u1',
    relation: 'owner',
    resource: 'Doc:d1',
  });
  expect(screen.getByRole('button', { name: 'Create Relation' })).toBeEnabled();
  expect(api.push).not.toHaveBeenCalled();
});
