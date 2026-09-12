import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { vi } from 'vitest';
import { CupBracketSection } from './CupBracketSection';
import type { BracketResponse } from '@/types/tournament';

// --- API mock ----------------------------------------------------------------
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: {
    getBracket: vi.fn(),
    updateExternalMatch: vi.fn(),
    createExternalMatch: vi.fn(),
    deleteExternalMatch: vi.fn(),
  },
}));

import { tournamentsApi } from '@/api/tournaments';

const mockGetBracket = tournamentsApi.getBracket as ReturnType<typeof vi.fn>;

function bracketFixture(overrides: Partial<BracketResponse> = {}): BracketResponse {
  return {
    rounds: [
      {
        roundName: 'FINAL',
        matches: [
          {
            id: 1,
            type: 'OUR_MATCH',
            homeTeam: 'My Team',
            awayTeam: 'Rivals FC',
            homeScore: 2,
            awayScore: 1,
            homePenalty: null,
            awayPenalty: null,
            isOurTeamHome: true,
            matchId: 99,
          },
        ],
      },
    ],
    ...overrides,
  };
}

// Probe component rendered on the /matches/:id destination route — surfaces the
// received location.state so the origin-propagation assertion is made against
// what the DESTINATION route observed, not merely against the source markup.
function LocationStateProbe() {
  const location = useLocation();
  return <div data-testid="location-state-probe">{JSON.stringify(location.state)}</div>;
}

function renderBracket(tournamentId = 9, canWrite = false, disableNavigation = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[`/tournaments/${tournamentId}`]}>
        <Routes>
          <Route
            path="/tournaments/:id"
            element={<CupBracketSection tournamentId={tournamentId} canWrite={canWrite} disableNavigation={disableNavigation} />}
          />
          <Route path="/matches/:id" element={<LocationStateProbe />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('CupBracketSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('UX-10 origin state (cup bracket View link)', () => {
    it('clicking the View link on an OUR_MATCH with a non-null matchId records /tournaments/9 as the origin', async () => {
      mockGetBracket.mockResolvedValue(bracketFixture());
      renderBracket(9, false);

      const viewLink = await screen.findByRole('link', { name: 'View' });
      fireEvent.click(viewLink);

      const probe = await screen.findByTestId('location-state-probe');
      expect(probe.textContent).toBe(JSON.stringify({ from: '/tournaments/9' }));
    });

    it('an EXTERNAL match (or one with a null matchId) renders no View link, so no origin is recorded', async () => {
      mockGetBracket.mockResolvedValue(
        bracketFixture({
          rounds: [
            {
              roundName: 'FINAL',
              matches: [
                {
                  id: 2,
                  type: 'EXTERNAL',
                  homeTeam: 'Team A',
                  awayTeam: 'Team B',
                  homeScore: null,
                  awayScore: null,
                  homePenalty: null,
                  awayPenalty: null,
                  isOurTeamHome: false,
                  matchId: null,
                },
              ],
            },
          ],
        }),
      );
      renderBracket(9, false);

      // Wait for the round heading to confirm the bracket rendered, then assert no View link.
      expect(await screen.findByText('Final')).toBeTruthy();
      expect(screen.queryByRole('link', { name: 'View' })).toBeNull();
    });
  });

  describe('93-02 E6/empty — empty-bracket copy branches on canWrite', () => {
    it('canWrite false and zero rounds renders the bare line, not the manager-oriented sentence', async () => {
      mockGetBracket.mockResolvedValue(bracketFixture({ rounds: [] }));
      renderBracket(9, false);

      expect(await screen.findByText('No bracket matches yet.')).toBeTruthy();
      expect(screen.queryByText(/Add matches with a round label/i)).toBeNull();
    });

    it('canWrite true and zero rounds still renders today\'s longer sentence', async () => {
      mockGetBracket.mockResolvedValue(bracketFixture({ rounds: [] }));
      renderBracket(9, true);

      expect(
        await screen.findByText(
          'No bracket matches yet. Add matches with a round label from the match detail page, or add additional results below.',
        ),
      ).toBeTruthy();
    });
  });

  describe('93-02 E4/partial — a rejected bracket query reads as an error, not an empty section', () => {
    it('a rejected bracket query renders the error line rather than the empty message', async () => {
      mockGetBracket.mockRejectedValue(new Error('network down'));
      renderBracket(9, false);

      expect(await screen.findByText("Couldn't load the bracket. Please try again later.")).toBeTruthy();
      expect(screen.queryByText('No bracket matches yet.')).toBeNull();
    });
  });

  describe('93-03 VIEW-09 — disableNavigation removes the View link (D-15/D-16)', () => {
    it('with disableNavigation set, the container holds zero anchors whose href points at a match-detail path', async () => {
      mockGetBracket.mockResolvedValue(bracketFixture());
      const { container } = renderBracket(9, false, true);

      await screen.findByText('Final');
      expect(container.querySelectorAll('a[href*="/matches/"]')).toHaveLength(0);
    });

    it('without disableNavigation, the existing View link still renders and still carries its origin state to the destination route', async () => {
      mockGetBracket.mockResolvedValue(bracketFixture());
      renderBracket(9, false, false);

      const viewLink = await screen.findByRole('link', { name: 'View' });
      fireEvent.click(viewLink);

      const probe = await screen.findByTestId('location-state-probe');
      expect(probe.textContent).toBe(JSON.stringify({ from: '/tournaments/9' }));
    });
  });
});
