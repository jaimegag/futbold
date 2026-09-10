import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlayerMatchBreakdownDialog } from './PlayerMatchBreakdownDialog';
import type { MatchBreakdownRow } from '@/types/stats';

vi.mock('@/api/stats', () => ({
  statsApi: { getPlayerStatBreakdown: vi.fn() },
}));

import { statsApi } from '@/api/stats';

const mockGetPlayerStatBreakdown = statsApi.getPlayerStatBreakdown as ReturnType<typeof vi.fn>;

// Row 1: positive position minutes — used for the field-parity assertion.
const rowWithPositions: MatchBreakdownRow = {
  statId: 1,
  matchId: 101,
  opponent: 'Rivals FC',
  matchDate: '2024-06-01',
  goals: 2,
  assists: 1,
  minutesPlayed: 90,
  source: 'MANUAL',
  positionMinutes: [
    { position: 'ST', minutes: 60 },
    { position: 'CAM', minutes: 30 },
  ],
};

// Row 2: every position-minutes entry is zero — used for the all-zero-position-minutes case.
const rowAllZeroPositions: MatchBreakdownRow = {
  statId: 2,
  matchId: 102,
  opponent: 'Second Opponent FC',
  matchDate: '2024-06-08',
  goals: 1,
  assists: 0,
  minutesPlayed: 45,
  source: 'MANUAL',
  positionMinutes: [{ position: 'ST', minutes: 0 }],
};

const fixtureRows: MatchBreakdownRow[] = [rowWithPositions, rowAllZeroPositions];

function renderDialog(data: MatchBreakdownRow[] = fixtureRows) {
  mockGetPlayerStatBreakdown.mockResolvedValue(data);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PlayerMatchBreakdownDialog
        playerId={1}
        playerName="Alice"
        open={true}
        onOpenChange={vi.fn()}
      />
    </QueryClientProvider>
  );
}

describe('PlayerMatchBreakdownDialog mobile card stack (UX-14, D-13/D-14/D-15)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // UI-SPEC backstop row (long-text/E3): the truncating element must be a plain span,
  // never a button and never a Badge. jsdom has no layout engine, so this proves WHICH
  // element carries the truncating class, never that truncation actually occurs — the
  // D-16 real-browser check at 360px/390px is what proves the latter.
  it('renders the opponent truncation element as a plain SPAN, never a button and never a Badge (negative structural)', async () => {
    renderDialog();

    const [opponentEl] = await screen.findAllByTestId('breakdown-opponent');

    expect(opponentEl.tagName).toBe('SPAN');
    expect(opponentEl.closest('button')).toBeNull();
    expect(opponentEl.getAttribute('data-slot')).not.toBe('badge');
    expect(opponentEl.closest('[data-slot="badge"]')).toBeNull();
  });

  // Structural proxy for the breakpoint split: the card stack and the table wrapper
  // must be exact complements (sm:hidden vs hidden sm:block). jsdom applies no CSS, so
  // this cannot prove which one actually renders at a given width — only that the two
  // containers carry the complementary breakpoint classes.
  it('the card stack and the table wrapper carry exactly complementary breakpoint classes', async () => {
    renderDialog();

    const cardStack = await screen.findByTestId('breakdown-cards');
    expect(cardStack.className).toContain('sm:hidden');

    const table = screen.getByRole('table');
    const tableWrapper = table.parentElement;
    expect(tableWrapper).not.toBeNull();
    expect(tableWrapper!.className).toContain('hidden');
    expect(tableWrapper!.className).toContain('sm:block');
  });

  // D-15 applies to BOTH grid children of DialogContent, not just the table wrapper.
  // The dialog's content container is a grid item (DialogContent is display:grid), so
  // without min-w-0 its automatic minimum size is its content's min-content width: a long
  // unbreakable opponent name widens the grid item instead of letting the card's opponent
  // span ellipsize, and content escapes the dialog's right edge. This shipped that way and
  // was caught only by the D-16 browser check (measured: the span did not ellipsize and
  // overhung the dialog by 353px at 360px). jsdom has no layout engine, so this can only
  // guard the class against deletion — it does NOT prove truncation. The real proof is
  // 92-ux14-360.png / 92-ux14-390.png and the recorded scrollWidth/clientWidth numbers.
  it('the card stack sits inside a min-w-0 grid item so a long opponent name cannot widen the dialog (D-15)', async () => {
    renderDialog();

    const cardStack = await screen.findByTestId('breakdown-cards');
    const gridItem = cardStack.parentElement;
    expect(gridItem).not.toBeNull();
    expect(gridItem!.className).toContain('min-w-0');
  });

  // Field parity (the plan's first prohibition): the card must carry every field the
  // six-column table carries. This is the assertion that would go red if a future edit
  // "simplified" the phone view by dropping a column.
  it('the first card carries every field the table carries: opponent, goals, assists, minutes, date, position code', async () => {
    renderDialog();

    const cardStack = await screen.findByTestId('breakdown-cards');
    const firstCard = within(cardStack).getByText('Rivals FC').closest('div.bg-white');
    expect(firstCard).not.toBeNull();
    const card = within(firstCard as HTMLElement);

    expect(card.getByText('Rivals FC')).toBeDefined();
    expect(card.getByText('2')).toBeDefined(); // goals
    expect(card.getByText('1')).toBeDefined(); // assists
    expect(card.getByText('90')).toBeDefined(); // minutes
    expect(card.getByText('01 Jun 2024')).toBeDefined(); // formatted date
    expect(card.getByText('ST')).toBeDefined(); // position code
  });

  // All-zero position minutes: the card still shows its three stat values, and no
  // position chip renders for it.
  it('a row whose position minutes are all zero still renders its three stat values, with no position chip', async () => {
    renderDialog();

    const cardStack = await screen.findByTestId('breakdown-cards');
    const secondCard = within(cardStack)
      .getByText('Second Opponent FC')
      .closest('div.bg-white');
    expect(secondCard).not.toBeNull();
    const card = within(secondCard as HTMLElement);

    expect(card.getByText('1')).toBeDefined(); // goals
    expect(card.getByText('0')).toBeDefined(); // assists
    expect(card.getByText('45')).toBeDefined(); // minutes
    expect(card.queryByText('ST')).toBeNull(); // no chip — filtered out (minutes === 0)
  });

  // Order parity: the cards appear in the same order as the fixture array.
  it('renders the cards in the same order as the underlying rows array', async () => {
    renderDialog();

    const cardStack = await screen.findByTestId('breakdown-cards');
    const opponentEls = within(cardStack).getAllByTestId('breakdown-opponent');
    expect(opponentEls.map(el => el.textContent)).toEqual(['Rivals FC', 'Second Opponent FC']);
  });
});
