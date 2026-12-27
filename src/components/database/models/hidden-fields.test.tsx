import type { ComponentProps } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DataGrid } from './data-explorer/data-grid';
import { ExtraOptionsPopover } from './schema-editor/extra-options-popover';

vi.mock('@/lib/api/database', () => ({ updateSchemaDocument: vi.fn() }));

describe('fields that are hidden from clients', () => {
  it('can be set in the extra options of a field', () => {
    const onUpdate = vi.fn();
    const editor = (select?: boolean) => (
      <TooltipProvider>
        <ExtraOptionsPopover
          field={{ id: 'a', name: 'code', type: 'String', select }}
          onUpdate={onUpdate}
        />
      </TooltipProvider>
    );
    const { rerender } = render(editor());
    fireEvent.click(screen.getByLabelText('Extra options for code'));
    fireEvent.click(screen.getByLabelText('Hidden from clients'));
    expect(onUpdate).toHaveBeenLastCalledWith({ select: false });
    rerender(editor(false));
    fireEvent.click(screen.getByLabelText('Hidden from clients'));
    expect(onUpdate).toHaveBeenLastCalledWith({ select: undefined });
  });

  it('are not shown as empty in the documents', () => {
    const props = {
      documents: [{ _id: '6b3027e163248fa46894110d', empty: null }],
      schemaFields: ['code', 'codes', 'empty', 'unset'],
      schema: {
        name: 'Note',
        fields: {
          code: { type: 'String', select: false },
          codes: [{ type: 'String', select: false }],
          empty: { type: 'String', select: false },
          unset: { type: 'String' },
        },
      },
      permissions: { canModifyField: () => false },
      selectedRows: [],
      currentPage: 1,
      pageSize: 10,
      totalCount: 1,
      totalPages: 1,
    } as unknown as ComponentProps<typeof DataGrid>;
    render(<DataGrid {...props} />);
    expect(screen.getAllByText('Hidden')).toHaveLength(2);
    expect(screen.getAllByText('NULL')).toHaveLength(2);
  });
});
