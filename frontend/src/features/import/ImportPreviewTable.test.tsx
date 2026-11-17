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

  it('keeps the max-h-72 height cap on the md-and-up table box, and every row stays reachable below md as a card (D-04, 138 D-01)', () => {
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
    // 138 D-01: the table is the md-and-up half; the md:hidden card stack is the phone half.
    expect(container!.classList.contains('hidden')).toBeTruthy();
    expect(container!.classList.contains('md:block')).toBeTruthy();

    const cards = screen.getByTestId('import-preview-cards');
    expect(cards.classList.contains('md:hidden')).toBeTruthy();
    expect(container!.contains(cards)).toBe(false);
    expect([...cards.classList].some(c => c.startsWith('max-h-'))).toBe(false);
    expect(cards.classList.contains('overflow-y-auto')).toBe(false);

    const cardEls = within(cards).getAllByTestId('import-preview-card');
    expect(cardEls.length).toBe(mappings.length);
    for (const card of cardEls) {
      expect(within(card).getAllByRole('combobox')).toHaveLength(1);
    }

    // IMPT-22 ordering edge: cards keep the parse order, same as the table body.
    const cardNames = within(cards)
      .getAllByTestId('import-preview-card-name')
      .map(el => el.textContent);
    const bodyNames = within(table)
      .getAllByRole('row')
      .slice(1)
      .map(r => r.querySelector('td')!.textContent);
    expect(cardNames).toEqual(bodyNames);
  });
});
