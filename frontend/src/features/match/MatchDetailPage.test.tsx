import type { ReactNode } from 'react';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MatchDetailPage, resolveBackTarget } from './MatchDetailPage';
import type { Match } from '@/types/match';

// --- Router mock: fixed match id in the path --------------------------------
// mockLocation is mutable module-scope state (UX-10) so each test can drive
// location.state without re-mocking react-router-dom per test; reset in beforeEach.
let mockLocation: { state: unknown } = { state: null };
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: '1' }),
  useNavigate: () => vi.fn(),
  useLocation: () => mockLocation,
  Link: ({ to, children }: { to: string; children?: ReactNode }) => <a href={to}>{children}</a>,
}));

// --- Auth mock: configurable per-test canWrite -------------------------------
let mockCanWrite = false;
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => mockCanWrite,
}));

// --- Child-component stubs (keep their internal queries/forms from firing,
// and let SquadPicker/PlayerStatsTable capture the matchStatus prop they
// receive so MATCH-06 no-regress passthrough is a real behavioral assertion,
// not a snapshot) --------------------------------------------------------
vi.mock('./MatchForm', () => ({
  MatchForm: () => <div data-testid="match-form-stub" />,
}));
vi.mock('./MatchEventsSection', () => ({
  MatchEventsSection: () => <div data-testid="match-events-section-stub" />,
}));
vi.mock('./SquadPicker', () => ({
  SquadPicker: ({ matchStatus }: { matchStatus: string }) => (
    <div data-testid="squad-picker-stub" data-match-status={matchStatus} />
  ),
}));
vi.mock('./PlayerStatsTable', () => ({
  PlayerStatsTable: ({ matchStatus }: { matchStatus: string }) => (
    <div data-testid="player-stats-table-stub" data-match-status={matchStatus} />
  ),
}));

// --- API mocks ----------------------------------------------------------
vi.mock('@/api/matches', () => ({
  matchesApi: { getById: vi.fn(), getSquad: vi.fn() },
}));
vi.mock('@/api/players', () => ({
  playersApi: { getAll: vi.fn() },
}));

import { matchesApi } from '@/api/matches';
import { playersApi } from '@/api/players';

const mockGetById = matchesApi.getById as ReturnType<typeof vi.fn>;
const mockGetSquad = matchesApi.getSquad as ReturnType<typeof vi.fn>;
const mockGetAllPlayers = playersApi.getAll as ReturnType<typeof vi.fn>;

function makeMatch(overrides: Partial<Match> = {}): Match {
  return {
    id: 1,
    tournamentId: 1,
    tournamentName: 'Spring League',
    matchDate: '2024-06-01',
    opponent: 'Rivals FC',
    venue: 'Home Ground',
    homeAway: 'HOME',
    status: 'SCHEDULED',
    goalsFor: null,
    goalsAgainst: null,
    penaltyFor: null,
    penaltyAgainst: null,
    round: null,
    result: null,
    ...overrides,
  };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MatchDetailPage />
    </QueryClientProvider>,
  );
}

describe('MatchDetailPage status pill (MATCH-05)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCanWrite = false;
    mockLocation = { state: null };
    mockGetSquad.mockResolvedValue([]);
    mockGetAllPlayers.mockResolvedValue([]);
  });

  it('renders a "Scheduled" read-only status pill next to the date for a read-only viewer', async () => {
    mockGetById.mockResolvedValue(makeMatch({ status: 'SCHEDULED' }));
    renderPage();

    expect(await screen.findByText('Scheduled')).toBeDefined();
    // Read-only viewer (canWrite=false): the manager status Select must not render,
    // proving the pill is genuinely outside the canWrite guard, not a stray duplicate.
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('renders a "Cancelled" read-only status pill for a legacy cancelled match, visible to a read-only viewer', async () => {
    mockCanWrite = false;
    mockGetById.mockResolvedValue(makeMatch({ status: 'CANCELLED' }));
    renderPage();

    expect(await screen.findByText('Cancelled')).toBeDefined();
  });

  it('still shows the read-only pill for a manager (canWrite=true), proving it renders for all viewers, not just read-only ones', async () => {
    mockCanWrite = true;
    mockGetById.mockResolvedValue(makeMatch({ status: 'SCHEDULED' }));
    renderPage();

    // Scope to the date paragraph (the header metadata area) so this is
    // disambiguated from the manager status Select's own "Scheduled" trigger
    // value, which coexists on the page once canWrite=true.
    const dateParagraph = (await screen.findByText(/June 1, 2024/)).closest('p');
    expect(dateParagraph).not.toBeNull();
    expect(within(dateParagraph as HTMLElement).getByText('Scheduled')).toBeDefined();
  });
});

describe('MatchDetailPage manager status Select (MATCH-05, D-07/D-08)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCanWrite = true;
    mockLocation = { state: null };
    mockGetSquad.mockResolvedValue([]);
    mockGetAllPlayers.mockResolvedValue([]);
    // jsdom does not implement these — Radix Select's pointer-based open/scroll
    // handling needs them stubbed so fireEvent can open the listbox in tests.
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('offers only Scheduled and Completed as selectable options for a non-cancelled match', async () => {
    mockGetById.mockResolvedValue(makeMatch({ status: 'SCHEDULED' }));
    renderPage();

    const trigger = await screen.findByRole('combobox');
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    fireEvent.click(trigger);

    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Scheduled' })).toBeDefined();
    });
    expect(screen.getByRole('option', { name: 'Completed' })).toBeDefined();
    expect(screen.queryByRole('option', { name: 'Cancelled' })).toBeNull();
  });

  it('shows "Cancelled" as the current trigger value for a legacy cancelled match, without offering it as a selectable option list addition beyond the legacy value itself', async () => {
    mockGetById.mockResolvedValue(makeMatch({ status: 'CANCELLED' }));
    renderPage();

    // The trigger displays the true current legacy value.
    const trigger = await screen.findByRole('combobox');
    await waitFor(() => {
      expect(trigger.textContent).toBe('Cancelled');
    });

    // Opening the dropdown still offers Scheduled/Completed plus the legacy
    // Cancelled entry (so the trigger can keep displaying the true value) —
    // it is present only because the match already holds it, not as a normal
    // addable option for a non-cancelled match (covered by the prior test).
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    fireEvent.click(trigger);
    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Scheduled' })).toBeDefined();
    });
    expect(screen.getByRole('option', { name: 'Completed' })).toBeDefined();
    expect(screen.getByRole('option', { name: 'Cancelled' })).toBeDefined();
  });
});

describe('MatchDetailPage no-regress matchStatus passthrough (MATCH-06)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCanWrite = true;
    mockLocation = { state: null };
    mockGetSquad.mockResolvedValue([]);
    mockGetAllPlayers.mockResolvedValue([]);
  });

  it('passes the real match.status through to both SquadPicker and PlayerStatsTable', async () => {
    mockGetById.mockResolvedValue(makeMatch({ status: 'COMPLETED', goalsFor: 2, goalsAgainst: 1, result: 'W' }));
    renderPage();

    const squadPickerStub = await screen.findByTestId('squad-picker-stub');
    const playerStatsTableStub = await screen.findByTestId('player-stats-table-stub');

    expect(squadPickerStub.getAttribute('data-match-status')).toBe('COMPLETED');
    expect(playerStatsTableStub.getAttribute('data-match-status')).toBe('COMPLETED');
  });

  it('propagates a different match.status value (SCHEDULED) to both child components, proving the prop tracks the real match and is not hardcoded', async () => {
    mockGetById.mockResolvedValue(makeMatch({ status: 'SCHEDULED' }));
    renderPage();

    const squadPickerStub = await screen.findByTestId('squad-picker-stub');
    const playerStatsTableStub = await screen.findByTestId('player-stats-table-stub');

    expect(squadPickerStub.getAttribute('data-match-status')).toBe('SCHEDULED');
    expect(playerStatsTableStub.getAttribute('data-match-status')).toBe('SCHEDULED');
  });
});

describe('MatchDetailPage Match Events section (MATCH-08)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocation = { state: null };
    mockGetSquad.mockResolvedValue([]);
    mockGetAllPlayers.mockResolvedValue([]);
  });

  it('renders the Match Events section for a read-only token viewer, proving the section is not manager-only', async () => {
    mockCanWrite = false;
    mockGetById.mockResolvedValue(makeMatch({ status: 'SCHEDULED' }));
    renderPage();

    expect(await screen.findByTestId('match-events-section-stub')).toBeTruthy();
  });
});

describe('UX-10 origin-aware back navigation', () => {
  describe('resolveBackTarget (pure resolver)', () => {
    it('returns the /matches fallback for null state', () => {
      expect(resolveBackTarget(null)).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the /matches fallback for undefined state', () => {
      expect(resolveBackTarget(undefined)).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the /matches fallback for an object with no from key', () => {
      expect(resolveBackTarget({})).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the /matches fallback for an empty-string from', () => {
      expect(resolveBackTarget({ from: '' })).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the /matches fallback for a non-string from', () => {
      expect(resolveBackTarget({ from: 42 })).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the /matches fallback for a from value with no leading slash', () => {
      expect(resolveBackTarget({ from: 'tournaments/5' })).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the /matches fallback for a protocol-relative from value', () => {
      expect(resolveBackTarget({ from: '//evil.example/x' })).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the /matches fallback for the backslash protocol-relative variant', () => {
      expect(resolveBackTarget({ from: '/\\evil.example/x' })).toEqual({ to: '/matches', label: 'Matches' });
      expect(resolveBackTarget({ from: '\\\\evil.example/x' })).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the /matches fallback for an absolute-URL from value', () => {
      expect(resolveBackTarget({ from: 'https://evil.example' })).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns /matches with label "Matches" for the adjacency case where from is exactly /matches', () => {
      expect(resolveBackTarget({ from: '/matches' })).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('returns the tournament destination with label "Back" for a tournament from value', () => {
      expect(resolveBackTarget({ from: '/tournaments/5' })).toEqual({ to: '/tournaments/5', label: 'Back' });
    });

    // 94-01 D-12: the label compares only the pathname portion of `from`, so a season-scoped
    // /matches?... URL still reads "Matches" instead of regressing to "Back".
    it('returns the full query-carrying matches path with label "Matches" (D-12)', () => {
      expect(resolveBackTarget({ from: '/matches?season=2026' })).toEqual({
        to: '/matches?season=2026',
        label: 'Matches',
      });
    });

    it('returns the full query-carrying tournament path with label "Back" (D-12)', () => {
      expect(resolveBackTarget({ from: '/tournaments/5?foo=bar' })).toEqual({
        to: '/tournaments/5?foo=bar',
        label: 'Back',
      });
    });

    it('still returns the "Matches" label for a bare /matches path (no regression)', () => {
      expect(resolveBackTarget({ from: '/matches' })).toEqual({ to: '/matches', label: 'Matches' });
    });

    it('still rejects a protocol-relative from value with a query string appended, proving validation runs against the full string, not just the pathname slice', () => {
      expect(resolveBackTarget({ from: '//evil.example/x?season=2026' })).toEqual({
        to: '/matches',
        label: 'Matches',
      });
    });

    it('still rejects the backslash protocol-relative variant with a query string appended', () => {
      expect(resolveBackTarget({ from: '/\\evil.example/x?season=2026' })).toEqual({
        to: '/matches',
        label: 'Matches',
      });
    });
  });

  describe('rendered page', () => {
    beforeEach(() => {
      vi.clearAllMocks();
      mockCanWrite = false;
      mockGetSquad.mockResolvedValue([]);
      mockGetAllPlayers.mockResolvedValue([]);
    });

    it('with state { from: "/tournaments/5" } and a loaded match, the header back link points at /tournaments/5 and reads "← Back"', async () => {
      mockLocation = { state: { from: '/tournaments/5' } };
      mockGetById.mockResolvedValue(makeMatch());
      renderPage();

      const link = await screen.findByRole('link');
      expect(link.getAttribute('href')).toBe('/tournaments/5');
      expect(link.textContent).toBe('← Back');
    });

    it('with state { from: "/tournaments/5" } and a rejected getById, the error-branch back link points at /tournaments/5 and reads "← Back"', async () => {
      mockLocation = { state: { from: '/tournaments/5' } };
      mockGetById.mockRejectedValue(new Error('boom'));
      renderPage();

      const link = await screen.findByRole('link');
      expect(link.getAttribute('href')).toBe('/tournaments/5');
      expect(link.textContent).toBe('← Back');
    });

    it('with state null, both the header and error-branch links render href /matches and text "← Matches"', async () => {
      mockLocation = { state: null };
      mockGetById.mockResolvedValue(makeMatch());
      renderPage();

      const link = await screen.findByRole('link');
      expect(link.getAttribute('href')).toBe('/matches');
      expect(link.textContent).toBe('← Matches');
    });

    it('with state null and a rejected getById, the error-branch link renders href /matches and text "← Matches"', async () => {
      mockLocation = { state: null };
      mockGetById.mockRejectedValue(new Error('boom'));
      renderPage();

      const link = await screen.findByRole('link');
      expect(link.getAttribute('href')).toBe('/matches');
      expect(link.textContent).toBe('← Matches');
    });
  });
});

describe('MatchDetailPage tournament badge truncation (UX-11, D-07/D-08)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCanWrite = false;
    mockLocation = { state: null };
    mockGetSquad.mockResolvedValue([]);
    mockGetAllPlayers.mockResolvedValue([]);
  });

  it('renders the truncating element as an inner block SPAN that is NOT the flex Badge itself — asserted BEFORE class presence, because a class-presence-only assertion passed for the whole life of the G-82-B bug (CLAUDE.md § "UI Components")', async () => {
    const longName = 'UltraUltraUltraUltraUltraUltraUltraUltraUltraUltraUltraUltraUltraUltra';
    mockGetById.mockResolvedValue(makeMatch({ tournamentName: longName }));
    renderPage();

    const truncEl = await screen.findByText(longName);

    // Identity first — this is the assertion D-08 exists for.
    expect(truncEl.tagName).toBe('SPAN');
    expect(truncEl.tagName).not.toBe('BUTTON');
    expect(truncEl.closest('button')).toBeNull();

    // The load-bearing assertion (CR-01): the element carrying the truncation must NOT be
    // the Badge itself. badgeVariants opens with `inline-flex`, and text-overflow never
    // clips an anonymous flex item — so `text-ellipsis` on the Badge is inert, exactly as
    // `truncate` is inert on a <button>. The truncating element must be an inner child.
    expect(truncEl.getAttribute('data-slot')).not.toBe('badge');
    const badgeEl = truncEl.closest('[data-slot="badge"]');
    expect(badgeEl).not.toBeNull();
    expect(badgeEl).not.toBe(truncEl);

    // Only then, class presence — `truncate` and `block` on the inner span, the width
    // bound on the Badge that contains it.
    expect(truncEl.classList.contains('truncate')).toBe(true);
    expect(truncEl.classList.contains('block')).toBe(true);
    expect(Array.from(badgeEl!.classList).some((c) => c.startsWith('max-w-'))).toBe(true);

    // The DOM is not shortened — only the paint is (UX-11/encoding edge).
    expect(truncEl.textContent).toBe(longName);
    expect(badgeEl!.getAttribute('title')).toBe(longName);
  });

  it('the header group holding the tournament Badge is allowed to shrink: no shrink-0, has min-w-0 (390px overflow regression)', async () => {
    // jsdom has no layout engine, so overflow itself is verified in a browser; this pins the
    // structural cause. A `shrink-0` group keeps its full content width, so the Badge never
    // shrinks below its 12rem max-w cap, the inner-span truncation never engages, and the page
    // scrolls sideways.
    mockCanWrite = true;
    mockGetById.mockResolvedValue(makeMatch({ tournamentName: 'EDP Futures Spring 2026' }));
    renderPage();

    const truncEl = await screen.findByText('EDP Futures Spring 2026');
    const badgeEl = truncEl.closest('[data-slot="badge"]');
    const group = badgeEl!.parentElement!;

    expect(group.classList.contains('shrink-0')).toBe(false);
    expect(group.classList.contains('min-w-0')).toBe(true);

    // badgeVariants carries `shrink-0`; the Badge must override it, or the group can shrink
    // while the Badge overflows it (a browser measured scrollWidth 480 at 390px that way).
    expect(badgeEl!.classList.contains('shrink-0')).toBe(false);

    // The header row wraps at phone width instead of overflowing.
    expect(group.parentElement!.classList.contains('flex-wrap')).toBe(true);

    // The Edit button is a button: it cannot truncate, so it must not be squeezed instead.
    // `shrink-0` comes from buttonVariants' base classes, so this pins that the Button is not
    // overridden to shrink; it does not guard the header fix itself (it held before the fix too).
    const editBtn = screen.getByRole('button', { name: /edit match/i });
    expect(group.contains(editBtn)).toBe(true);
    expect(editBtn.classList.contains('shrink-0')).toBe(true);
  });

  it('the score form and the status row wrap at phone width (320px overflow regression)', async () => {
    // jsdom cannot measure overflow; a browser measured scrollWidth 336 at 320px from the
    // unwrapped score form and 323 from the status row. This pins the structural fix.
    mockCanWrite = true;
    mockGetById.mockResolvedValue(makeMatch({}));
    renderPage();

    const saveBtn = await screen.findByRole('button', { name: /save score/i });
    expect(saveBtn.closest('form')!.classList.contains('flex-wrap')).toBe(true);

    const statusBtn = screen.getByRole('button', { name: /update status/i });
    expect(statusBtn.parentElement!.classList.contains('flex-wrap')).toBe(true);
  });

  it('renders the header without throwing when tournamentName is the empty string (UX-11/empty edge)', async () => {
    mockGetById.mockResolvedValue(makeMatch({ tournamentName: '' }));
    renderPage();

    expect(await screen.findByText(/June 1, 2024/)).toBeDefined();
  });
});
