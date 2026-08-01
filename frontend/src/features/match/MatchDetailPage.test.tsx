import type { ReactNode } from 'react';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MatchDetailPage } from './MatchDetailPage';
import type { Match } from '@/types/match';

// --- Router mock: fixed match id in the path --------------------------------
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: '1' }),
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>,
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
