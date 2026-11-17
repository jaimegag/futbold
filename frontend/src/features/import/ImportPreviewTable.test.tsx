import { render, screen, within, fireEvent } from '@testing-library/react';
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

// 138 D-02 to D-06: card shape, long names, and the one option list both halves share.
const LONG_CSV_NAME = 'Maximilianus Featherstonehaughmontgomeryravenscroft';
const LONG_PLAYER_NAME = 'Otto Featherstonehaugh-Montgomery-Ravenscroft';

const LONG_MAPPINGS: PlayerMapping[] = [
  {
    csvName: LONG_CSV_NAME,
    minutesPlayed: 30,
    positionMinutes: [],
    status: 'UNRECOGNIZED',
    matchedPlayerId: null,
    matchedPlayerName: null,
    candidates: [
      { playerId: 5, playerName: 'Caspian Reeve' },
      { playerId: 12, playerName: LONG_PLAYER_NAME },
    ],
    isStarter: false,
  },
  {
    csvName: 'Otto',
    minutesPlayed: 50,
    positionMinutes: [],
    status: 'MATCHED',
    matchedPlayerId: 12,
    matchedPlayerName: LONG_PLAYER_NAME,
    candidates: [],
    isStarter: true,
  },
  {
    csvName: 'C. Reeve',
    minutesPlayed: 90,
    positionMinutes: [],
    status: 'MATCHED',
    matchedPlayerId: 5,
    matchedPlayerName: 'Caspian Reeve',
    candidates: [],
    isStarter: true,
  },
];

// The closed trigger shows its label in an inner span. truncate on the SelectTrigger <button> or on
// the flex select-value span is inert (CLAUDE.md UI Components), so assert identity before classes.
function expectInnerSpanTruncation(el: HTMLElement) {
  expect(el.tagName).not.toBe('BUTTON');
  expect(el.getAttribute('data-slot')).not.toBe('select-value');
  expect(el.parentElement!.closest('[data-slot="select-value"]')).not.toBeNull();
  expect(el.closest('button')).not.toBeNull();
  expect(el.classList.contains('truncate')).toBe(true);
  expect(el.classList.contains('block')).toBe(true);
  expect(el.classList.contains('min-w-0')).toBe(true);
  expect(el.textContent).toBe(LONG_PLAYER_NAME);
}

describe('ImportPreviewTable phone cards and long names (IMPT-22, 138 D-02 to D-06)', () => {
  beforeEach(() => {
    // jsdom does not implement these; Radix Select needs them to open in tests.
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  function halves() {
    return [
      within(screen.getByTestId('import-preview-cards')),
      within(screen.getByTestId('import-preview-table')),
    ];
  }

  it('A (D-06): an auto-matched long player name ends in an ellipsis on an inner block span, in both halves', () => {
    render(
      <ImportPreviewTable mappings={LONG_MAPPINGS} resolvedOverrides={{}} onOverrideChange={vi.fn()} />,
    );
    for (const half of halves()) {
      expectInnerSpanTruncation(half.getByText(LONG_PLAYER_NAME));
    }
  });

  it('B (D-06): an overridden long player name does the same, in both halves', () => {
    render(
      <ImportPreviewTable
        mappings={LONG_MAPPINGS}
        resolvedOverrides={{ [LONG_CSV_NAME]: 12 }}
        onOverrideChange={vi.fn()}
      />,
    );
    for (const half of halves()) {
      const els = half.getAllByText(LONG_PLAYER_NAME);
      // The auto-matched Otto row and the overridden long-CSV-name row.
      expect(els).toHaveLength(2);
      els.forEach(expectInnerSpanTruncation);
    }
  });

  it('C (D-02 to D-05): a long CSV name wraps beside its badge, minutes and role read as text, triggers differ per half', () => {
    render(
      <ImportPreviewTable mappings={LONG_MAPPINGS} resolvedOverrides={{}} onOverrideChange={vi.fn()} />,
    );
    const cards = screen.getByTestId('import-preview-cards');
    const cardEls = within(cards).getAllByTestId('import-preview-card');

    const longCard = cardEls.find(
      c => within(c).getByTestId('import-preview-card-name').textContent === LONG_CSV_NAME,
    )!;
    const name = within(longCard).getByTestId('import-preview-card-name');
    expect(name.classList.contains('truncate')).toBe(false);
    expect(name.classList.contains('min-w-0')).toBe(true);
    expect(name.classList.contains('wrap-anywhere')).toBe(true);
    expect(name.textContent).toBe(LONG_CSV_NAME);

    const badge = name.nextElementSibling!;
    expect(badge.getAttribute('data-slot')).toBe('badge');
    expect(badge.textContent).toBe('UNRECOGNIZED');
    expect(badge.classList.contains('shrink-0')).toBe(true);

    expect(longCard.textContent).toContain('30 min · Sub');
    const ottoCard = cardEls.find(
      c => within(c).getByTestId('import-preview-card-name').textContent === 'Otto',
    )!;
    expect(ottoCard.textContent).toContain('50 min · Starter');

    for (const box of within(cards).getAllByRole('combobox')) {
      expect(box.classList.contains('w-full')).toBe(true);
      expect(box.classList.contains('min-w-0')).toBe(true);
      expect(box.classList.contains('w-48')).toBe(false);
    }
    for (const box of within(screen.getByTestId('import-preview-table')).getAllByRole('combobox')) {
      expect(box.classList.contains('w-48')).toBe(true);
      expect(box.classList.contains('w-full')).toBe(false);
    }
  });

  it('D (rule 2(b)): a MATCHED row set to Skip still lists its matched player and can be set back to it', async () => {
    const onOverrideChange = vi.fn();
    render(
      <ImportPreviewTable
        mappings={LONG_MAPPINGS}
        resolvedOverrides={{ 'C. Reeve': null }}
        onOverrideChange={onOverrideChange}
      />,
    );
    const cards = screen.getByTestId('import-preview-cards');
    const card = within(cards)
      .getAllByTestId('import-preview-card')
      .find(c => within(c).getByTestId('import-preview-card-name').textContent === 'C. Reeve')!;
    const trigger = within(card).getByRole('combobox');

    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    fireEvent.click(trigger);
    const option = await screen.findByRole('option', { name: 'Caspian Reeve' });
    fireEvent.pointerUp(option);
    fireEvent.click(option);

    expect(onOverrideChange).toHaveBeenCalledWith('C. Reeve', 5);
  });
});

describe('ImportPreviewTable desktop CSV name wrap (138-02 rule 2(b))', () => {
  // TableCell is whitespace-nowrap, so an unbroken CSV name widened the md-and-up table past the
  // 896px dialog and it scrolled sideways (measured at 1280 in 138-BROWSER-CHECK.md). jsdom cannot
  // see layout, so assert which element carries the wrap: never the nowrap <td> itself.
  it('E: the table renders the CSV name in an inner element that wraps, not as bare <td> text', () => {
    render(
      <ImportPreviewTable mappings={LONG_MAPPINGS} resolvedOverrides={{}} onOverrideChange={vi.fn()} />,
    );
    const name = within(screen.getByTestId('import-preview-table')).getByText(LONG_CSV_NAME);
    expect(name.tagName).not.toBe('TD');
    expect(name.closest('td')).not.toBeNull();
    expect(name.classList.contains('whitespace-normal')).toBe(true);
    expect(name.classList.contains('wrap-anywhere')).toBe(true);
  });
});

describe('ImportPreviewTable dropdown names (138 review IN-01)', () => {
  it('names every row dropdown after its CSV row, in both halves', () => {
    render(
      <ImportPreviewTable mappings={LONG_MAPPINGS} resolvedOverrides={{}} onOverrideChange={vi.fn()} />,
    );
    for (const half of [screen.getByTestId('import-preview-cards'), screen.getByTestId('import-preview-table')]) {
      expect(within(half).getByRole('combobox', { name: `Roster player for ${LONG_CSV_NAME}` })).toBeTruthy();
      expect(within(half).getByRole('combobox', { name: 'Roster player for Otto' })).toBeTruthy();
    }
  });
});
