import { render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { ImportPreviewTable } from './ImportPreviewTable';
import { BRAND_TABLE_HEADER_CLASS, BRAND_TABLE_ROW_CLASS } from '@/components/ui/brand-table';
import type { PlayerMapping } from '@/types/import';

const mappings: PlayerMapping[] = [
  {
    csvName: 'C. Reeve',
    minutesPlayed: 90,
    positionMinutes: [],
    status: 'MATCHED',
    matchedPlayerId: 1,
    matchedPlayerName: 'Caspian Reeve',
    candidates: [],
    isStarter: true,
  },
  {
    csvName: 'A. Jones',
    minutesPlayed: 45,
    positionMinutes: [],
    status: 'AMBIGUOUS',
    matchedPlayerId: null,
    matchedPlayerName: null,
    candidates: [
      { playerId: 2, playerName: 'Alex Jones' },
      { playerId: 3, playerName: 'Andy Jones' },
    ],
    isStarter: false,
  },
];

describe('ImportPreviewTable (UX-13, D-04)', () => {
  it('the header row carries every class in BRAND_TABLE_HEADER_CLASS', () => {
    render(
      <ImportPreviewTable mappings={mappings} resolvedOverrides={{}} onOverrideChange={vi.fn()} />,
    );

    const table = screen.getByRole('table');
    const headerRow = within(table).getAllByRole('row')[0];
    for (const cls of BRAND_TABLE_HEADER_CLASS.split(' ')) {
      expect(headerRow.classList.contains(cls)).toBeTruthy();
    }
  });

  it('every body row carries every class in BRAND_TABLE_ROW_CLASS', () => {
    render(
      <ImportPreviewTable mappings={mappings} resolvedOverrides={{}} onOverrideChange={vi.fn()} />,
    );

    const table = screen.getByRole('table');
    const bodyRows = within(table).getAllByRole('row').slice(1);
    expect(bodyRows.length).toBe(2);
    for (const row of bodyRows) {
      for (const cls of BRAND_TABLE_ROW_CLASS.split(' ')) {
        expect(row.classList.contains(cls)).toBeTruthy();
      }
    }
  });

  it('keeps the max-h-72 height cap and stays visible below md (D-04)', () => {
    render(
      <ImportPreviewTable mappings={mappings} resolvedOverrides={{}} onOverrideChange={vi.fn()} />,
    );

    const table = screen.getByRole('table');
    const container = table.closest('[class*="max-h-72"]');
    expect(container).not.toBeNull();
    expect(container!.classList.contains('max-h-72')).toBeTruthy();
    expect(container!.classList.contains('overflow-y-auto')).toBeTruthy();
    expect(container!.classList.contains('border')).toBeTruthy();
    expect(container!.classList.contains('rounded')).toBeTruthy();
    expect(document.querySelector('.hidden')).toBeNull();
    expect(document.querySelector('[class*="md:block"]')).toBeNull();
  });
});
