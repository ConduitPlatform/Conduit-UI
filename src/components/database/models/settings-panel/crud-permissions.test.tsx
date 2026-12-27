import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DeclaredSchema } from '@/lib/models/database';
import { CrudPermissions } from './crud-permissions';
import { deriveCrudOperationsFromSchema } from './crud-state';

const schema = {
  modelOptions: {
    conduit: {
      cms: {
        enabled: true,
        crudOperations: {
          read: {
            enabled: true,
            authenticated: true,
            filterableFields: ['title'],
          },
        },
      },
    },
  },
} as unknown as DeclaredSchema;

describe('filterable fields of the read operation', () => {
  afterEach(cleanup);

  it('shows the stored fields and changes only them', () => {
    const operations = deriveCrudOperationsFromSchema(schema);
    const onChange = vi.fn();
    render(<CrudPermissions crudOperations={operations} onChange={onChange} />);
    const input = screen.getByLabelText('Filterable fields');
    expect(input).toHaveValue('title');

    fireEvent.change(input, { target: { value: 'title, author' } });
    expect(onChange).toHaveBeenLastCalledWith({
      ...operations,
      read: {
        enabled: true,
        authenticated: true,
        filterableFields: ['title', 'author'],
      },
    });

    fireEvent.change(input, { target: { value: '' } });
    expect(onChange.mock.lastCall?.[0].read.filterableFields).toBeNull();
  });
});
