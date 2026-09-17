import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';
import { MatchEventTable } from './MatchEventTable';
import type { MatchEvent } from '@/types/match';

// --- API mock: no real network, getEvents resolves a fabricated event array ------------
vi.mock('@/api/matches', () => ({
  matchesApi: {
    getEvents: vi.fn(),
  },
}));

import { matchesApi } from '@/api/matches';

const mockGetEvents = matchesApi.getEvents as ReturnType<typeof vi.fn>;

// --- Mutation mock: a controllable stub so the save path is observable without a
// network layer, per the plan's interface note. ------------------------------------------
const mutateSpy = vi.fn();

vi.mock('./useMatchMutations', () => ({
  useBulkReplaceEvents: vi.fn(),
}));

import { useBulkReplaceEvents } from './useMatchMutations';

const mockUseBulkReplaceEvents = useBulkReplaceEvents as ReturnType<typeof vi.fn>;

// Fabricated player/opponent names only (Phase 73 PII lesson) — never real roster data.
function makeEvent(overrides: Partial<MatchEvent> & { id: number }): MatchEvent {
  return {
    matchId: 1,
    eventType: 'GOAL',
    playerId: 1,
    playerName: 'Marco Ruiz',
    guestPlayerName: null,
    minute: 12,
    assistPlayerId: null,
    assistPlayerName: null,
    assistGuestName: null,
    playerOutId: null,
    playerOutName: null,
    playerOutGuestName: null,
    isOwnGoal: false,
    ...overrides,
  };
}

const squadPlayers = [
  { playerId: 1, playerName: 'Marco Ruiz' },
  { playerId: 2, playerName: 'Diego Fernandez' },
];
const allPlayers = [
  { id: 1, name: 'Marco Ruiz' },
  { id: 2, name: 'Diego Fernandez' },
];

function renderTable(
  events: MatchEvent[],
  overrides: Partial<ComponentProps<typeof MatchEventTable>> = {}
) {
  mockGetEvents.mockResolvedValue(events);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MatchEventTable
        matchId={1}
        squadPlayers={squadPlayers}
        allPlayers={allPlayers}
        canWrite
        {...overrides}
      />
    </QueryClientProvider>
  );
}

describe('MatchEventTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseBulkReplaceEvents.mockReturnValue({
      mutate: mutateSpy,
      isPending: false,
      isError: false,
      error: null,
    });
  });

  describe('viewer gating (76-03 defence-in-depth guard)', () => {
    it('renders nothing when canWrite is false', () => {
      const { container } = renderTable([], { canWrite: false });

      expect(container.firstChild).toBeNull();
    });
  });

  describe('card stack (D-13)', () => {
    it('holds exactly one card per event supplied', async () => {
      renderTable([
        makeEvent({ id: 1, eventType: 'GOAL', minute: 12 }),
        makeEvent({ id: 2, eventType: 'YELLOW_CARD', minute: 30 }),
        makeEvent({
          id: 3,
          eventType: 'SUBSTITUTION',
          minute: 41,
          playerId: 1,
          playerOutId: 2,
          playerOutName: 'Diego Fernandez',
        }),
      ]);

      const cardsContainer = await screen.findByTestId('event-cards');
      await waitFor(() => {
        expect(
          within(cardsContainer).getAllByRole('button', { name: 'Remove event' }).length
        ).toBe(3);
      });
    });

    it('each card exposes a type control, a player control, a minute control and a Remove event control', async () => {
      renderTable([makeEvent({ id: 1, eventType: 'GOAL', minute: 12 })]);

      const cardsContainer = await screen.findByTestId('event-cards');
      await waitFor(() => {
        expect(within(cardsContainer).getByText('Type')).toBeTruthy();
        expect(within(cardsContainer).getByText('Player')).toBeTruthy();
        expect(within(cardsContainer).getByText('Minute')).toBeTruthy();
        expect(
          within(cardsContainer).getByRole('button', { name: 'Remove event' })
        ).toBeTruthy();
      });
    });

    it('a GOAL card exposes the own-goal checkbox and the assist field', async () => {
      renderTable([makeEvent({ id: 1, eventType: 'GOAL', minute: 12 })]);

      const cardsContainer = await screen.findByTestId('event-cards');
      await waitFor(() => {
        expect(within(cardsContainer).getByText('Own goal')).toBeTruthy();
        expect(within(cardsContainer).getByText('Assist:')).toBeTruthy();
      });
      expect(within(cardsContainer).queryByText('Off:')).toBeNull();
    });

    it('a SUBSTITUTION card exposes the Off field and neither the own-goal nor assist field', async () => {
      renderTable([
        makeEvent({
          id: 1,
          eventType: 'SUBSTITUTION',
          minute: 41,
          playerId: 1,
          playerOutId: 2,
          playerOutName: 'Diego Fernandez',
        }),
      ]);

      const cardsContainer = await screen.findByTestId('event-cards');
      await waitFor(() => {
        expect(within(cardsContainer).getByText('Off:')).toBeTruthy();
      });
      expect(within(cardsContainer).queryByText('Own goal')).toBeNull();
      expect(within(cardsContainer).queryByText('Assist:')).toBeNull();
    });

    it('a SUBSTITUTION card renders the "None" placeholder on the On: control when no incoming player is selected (D-97-06)', async () => {
      renderTable([
        makeEvent({
          id: 1,
          eventType: 'SUBSTITUTION',
          minute: 53,
          playerId: null,
          playerName: null,
          guestPlayerName: null,
          playerOutId: 2,
          playerOutName: 'Diego Fernandez',
        }),
      ]);

      const cardsContainer = await screen.findByTestId('event-cards');
      await waitFor(() => {
        expect(within(cardsContainer).getByText('On:')).toBeTruthy();
      });
      expect(within(cardsContainer).getByText('None')).toBeTruthy();
    });

    it('a YELLOW_CARD card exposes neither the own-goal, assist, nor Off field', async () => {
      renderTable([makeEvent({ id: 1, eventType: 'YELLOW_CARD', minute: 60 })]);

      await screen.findByTestId('event-cards');
      const cardsContainer = screen.getByTestId('event-cards');
      await waitFor(() => {
        expect(
          within(cardsContainer).getByRole('button', { name: 'Remove event' })
        ).toBeTruthy();
      });
      expect(within(cardsContainer).queryByText('Own goal')).toBeNull();
      expect(within(cardsContainer).queryByText('Assist:')).toBeNull();
      expect(within(cardsContainer).queryByText('Off:')).toBeNull();
    });
  });

  describe('desktop table and card branch agreement (D-14 single-definition controls)', () => {
    it('render the same event count — both mounted in jsdom regardless of viewport', async () => {
      renderTable([
        makeEvent({ id: 1, eventType: 'GOAL', minute: 12 }),
        makeEvent({ id: 2, eventType: 'RED_CARD', minute: 70 }),
      ]);

      const table = await screen.findByRole('table');
      const cardsContainer = screen.getByTestId('event-cards');

      await waitFor(() => {
        const tableRemoveButtons = within(table).getAllByRole('button', { name: 'Remove event' });
        const cardRemoveButtons = within(cardsContainer).getAllByRole('button', {
          name: 'Remove event',
        });
        expect(tableRemoveButtons.length).toBe(2);
        expect(cardRemoveButtons.length).toBe(2);
        expect(tableRemoveButtons.length).toBe(cardRemoveButtons.length);
      });
    });
  });

  describe('action row', () => {
    it('renders "Add event" and, with rows present, a disabled "Save events" before any edit', async () => {
      renderTable([makeEvent({ id: 1, eventType: 'GOAL', minute: 12 })]);

      const saveButton = await screen.findByRole('button', { name: /save events/i });
      expect(screen.getByRole('button', { name: 'Add event' })).toBeTruthy();
      expect(saveButton.hasAttribute('disabled')).toBeTruthy();
    });

    it('does not render "Save events" when there are no rows', async () => {
      renderTable([]);

      await screen.findByTestId('event-cards');
      expect(screen.queryByRole('button', { name: /save events/i })).toBeNull();
    });
  });

  describe('substitution validation (MATCH-09 no-regression)', () => {
    it('surfaces the existing "Player off is required" message when saving a substitution missing the player-off side', async () => {
      renderTable([
        makeEvent({
          id: 1,
          eventType: 'SUBSTITUTION',
          minute: 41,
          playerId: 1,
          playerOutId: null,
          playerOutName: null,
        }),
      ]);

      await screen.findByTestId('event-cards');

      // Dirty the grid via a minute edit so "Save events" becomes enabled.
      const minuteInputs = await screen.findAllByPlaceholderText('Min');
      fireEvent.change(minuteInputs[0], { target: { value: '45' } });

      const saveButton = screen.getByRole('button', { name: /save events/i });
      await waitFor(() => expect(saveButton.hasAttribute('disabled')).toBeFalsy());

      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(
          screen.getAllByText('Player off is required for substitution.').length
        ).toBeGreaterThan(0);
      });
      expect(mutateSpy).not.toHaveBeenCalled();
    });

    it('saves a substitution row carrying only a player-off, with no incoming player (D-97-05, imported OUT-only event)', async () => {
      renderTable([
        makeEvent({
          id: 1,
          eventType: 'SUBSTITUTION',
          minute: 53,
          playerId: null,
          playerName: null,
          guestPlayerName: null,
          playerOutId: 2,
          playerOutName: 'Diego Fernandez',
        }),
      ]);

      await screen.findByTestId('event-cards');

      // Dirty the grid via a minute edit so "Save events" becomes enabled.
      const minuteInputs = await screen.findAllByPlaceholderText('Min');
      fireEvent.change(minuteInputs[0], { target: { value: '54' } });

      const saveButton = screen.getByRole('button', { name: /save events/i });
      await waitFor(() => expect(saveButton.hasAttribute('disabled')).toBeFalsy());

      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mutateSpy).toHaveBeenCalledTimes(1);
      });
      expect(screen.queryByText(/Player on/)).toBeNull();
    });
  });

  describe('onDirtyChange (D-07 guard input)', () => {
    it('fires with true after a field edit', async () => {
      const onDirtyChange = vi.fn();
      renderTable([makeEvent({ id: 1, eventType: 'GOAL', minute: 12 })], { onDirtyChange });

      await screen.findByTestId('event-cards');

      const minuteInputs = await screen.findAllByPlaceholderText('Min');
      fireEvent.change(minuteInputs[0], { target: { value: '50' } });

      await waitFor(() => {
        expect(onDirtyChange).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('sticky bottom action bar (D-15)', () => {
    it('carries the sticky-below-md classes AND the md:static desktop reset on the action row', async () => {
      renderTable([makeEvent({ id: 1, eventType: 'GOAL', minute: 12 })]);

      const addButton = await screen.findByRole('button', { name: 'Add event' });
      // Action row is the direct parent of the "Add event" button (MatchEventTable.tsx:588-591).
      const actionRow = addButton.parentElement;
      expect(actionRow).toBeTruthy();

      const classList = actionRow!.className;

      // Sticky-below-md treatment.
      expect(classList).toMatch(/(^|\s)sticky(\s|$)/);
      expect(classList).toMatch(/(^|\s)bottom-0(\s|$)/);
      expect(classList).toMatch(/(^|\s)z-10(\s|$)/);
      expect(classList).toMatch(/(^|\s)bg-background(\s|$)/);

      // md: desktop reset back to the static inline row.
      expect(classList).toMatch(/(^|\s)md:static(\s|$)/);
      expect(classList).toMatch(/(^|\s)md:z-auto(\s|$)/);
      expect(classList).toMatch(/(^|\s)md:bg-transparent(\s|$)/);
    });

    it('contains both "Add event" and "Save events" so the commit action is reachable from the same sticky bar', async () => {
      renderTable([makeEvent({ id: 1, eventType: 'GOAL', minute: 12 })]);

      const addButton = await screen.findByRole('button', { name: 'Add event' });
      const saveButton = await screen.findByRole('button', { name: /save events/i });
      const actionRow = addButton.parentElement;

      expect(actionRow?.contains(saveButton)).toBe(true);
    });
  });

  describe('no min-width invariant (D-13)', () => {
    it('renders no element with a min-w-[ arbitrary-value class anywhere in the component', async () => {
      const { container } = renderTable([
        makeEvent({ id: 1, eventType: 'GOAL', minute: 12 }),
        makeEvent({ id: 2, eventType: 'YELLOW_CARD', minute: 30 }),
      ]);

      await screen.findByTestId('event-cards');
      await screen.findByRole('table');

      const allElements = container.querySelectorAll('*');
      allElements.forEach(el => {
        const classAttr = el.getAttribute('class') ?? '';
        expect(classAttr).not.toMatch(/min-w-\[/);
      });
    });
  });
});
