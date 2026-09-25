import { render, screen, fireEvent, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import {
  MatchEventTimeline,
  sortEventsForTimeline,
  isOpponentGoal,
} from './MatchEventTimeline';
import { MatchEventsSection } from './MatchEventsSection';
import { BRAND_TABLE_HEADER_CLASS } from '@/components/ui/brand-table';
import { queryKeys } from '@/lib/queryKeys';
import type { MatchEvent } from '@/types/match';

// --- API mock ----------------------------------------------------------------
vi.mock('@/api/matches', () => ({
  matchesApi: {
    getEvents: vi.fn(),
  },
}));

import { matchesApi } from '@/api/matches';

const mockGetEvents = matchesApi.getEvents as ReturnType<typeof vi.fn>;

// Fabricated names only (Phase 73 PII lesson) — never real roster data.
function makeEvent(overrides: Partial<MatchEvent> & { id: number }): MatchEvent {
  return {
    matchId: 1,
    eventType: 'GOAL',
    playerId: null,
    playerName: null,
    guestPlayerName: null,
    minute: null,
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

function renderTimeline(
  events: MatchEvent[],
  props?: { showSubstitutions?: boolean; onShowSubstitutionsChange?: (show: boolean) => void },
) {
  mockGetEvents.mockResolvedValue(events);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const showSubstitutions = props?.showSubstitutions ?? true;
  const onShowSubstitutionsChange = props?.onShowSubstitutionsChange ?? vi.fn();
  return render(
    <QueryClientProvider client={client}>
      <MatchEventTimeline
        matchId={1}
        showSubstitutions={showSubstitutions}
        onShowSubstitutionsChange={onShowSubstitutionsChange}
      />
    </QueryClientProvider>,
  );
}

// Renders the real MatchEventsSection + MatchEventTimeline together over a mocked events
// API, so the MATCH-12 toggle test proves the wiring end to end, not just the timeline in
// isolation. Returns the QueryClient so tests can inspect the cache directly (Task 3).
function renderSectionWithEvents(events: MatchEvent[], canWrite = false) {
  mockGetEvents.mockResolvedValue(events);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MatchEventsSection matchId={1} squadPlayers={[]} allPlayers={[]} canWrite={canWrite} />
    </QueryClientProvider>,
  );
  return { client };
}

describe('MatchEventTimeline', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('sortEventsForTimeline (unit)', () => {
    it('sorts the timed group ascending by minute and appends the untimed group after it', () => {
      const events = [
        makeEvent({ id: 1, minute: 41 }),
        makeEvent({ id: 2, minute: 12 }),
        makeEvent({ id: 3, minute: null }),
        makeEvent({ id: 4, minute: 34 }),
      ];

      const { timed, untimed } = sortEventsForTimeline(events);

      expect(timed.map(e => e.id)).toEqual([2, 4, 1]);
      expect(untimed.map(e => e.id)).toEqual([3]);
    });

    it('keeps input order for events sharing the same minute (stable sort)', () => {
      const events = [
        makeEvent({ id: 1, minute: 20 }),
        makeEvent({ id: 2, minute: 20 }),
      ];

      const { timed } = sortEventsForTimeline(events);

      expect(timed.map(e => e.id)).toEqual([1, 2]);
    });

    it('returns an empty untimed group when every event has a minute', () => {
      const events = [makeEvent({ id: 1, minute: 5 }), makeEvent({ id: 2, minute: 10 })];

      const { untimed } = sortEventsForTimeline(events);

      expect(untimed).toEqual([]);
    });
  });

  describe('isOpponentGoal (unit)', () => {
    it('is true only for a GOAL with no scorer, no guest, and not an own goal', () => {
      expect(
        isOpponentGoal(
          makeEvent({ id: 1, eventType: 'GOAL', playerId: null, guestPlayerName: null, isOwnGoal: false }),
        ),
      ).toBe(true);
    });

    it('is false for an own goal', () => {
      expect(isOpponentGoal(makeEvent({ id: 2, eventType: 'GOAL', isOwnGoal: true }))).toBe(false);
    });

    it('is false for a scored (attributed) goal', () => {
      expect(
        isOpponentGoal(makeEvent({ id: 3, eventType: 'GOAL', playerId: 7, playerName: 'Test Scorer' })),
      ).toBe(false);
    });

    it('is false for a guest goal', () => {
      expect(
        isOpponentGoal(makeEvent({ id: 4, eventType: 'GOAL', playerId: null, guestPlayerName: 'Guest Player' })),
      ).toBe(false);
    });

    it('is false for a card or substitution event', () => {
      expect(isOpponentGoal(makeEvent({ id: 5, eventType: 'YELLOW_CARD', playerId: 1 }))).toBe(false);
      expect(isOpponentGoal(makeEvent({ id: 6, eventType: 'RED_CARD', playerId: 1 }))).toBe(false);
      expect(isOpponentGoal(makeEvent({ id: 7, eventType: 'SUBSTITUTION', playerId: 1 }))).toBe(false);
    });
  });

  describe('rendering', () => {
    it('shows a loading line, never the empty-state copy, while the events fetch is in flight', async () => {
      // Deferred so the query stays pending for the duration of the assertions —
      // without a loading branch, `events` is undefined here and the component
      // would render "No events recorded yet." on a match that has events.
      let resolveEvents!: (events: MatchEvent[]) => void;
      mockGetEvents.mockReturnValue(
        new Promise<MatchEvent[]>(resolve => {
          resolveEvents = resolve;
        }),
      );
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      render(
        <QueryClientProvider client={client}>
          <MatchEventTimeline
            matchId={1}
            showSubstitutions={true}
            onShowSubstitutionsChange={vi.fn()}
          />
        </QueryClientProvider>,
      );

      expect(screen.getByText('Loading match events...')).toBeTruthy();
      expect(screen.queryByText('No events recorded yet.')).toBeNull();

      resolveEvents([makeEvent({ id: 1, minute: 12, playerId: 1, playerName: 'Marisol Andrade' })]);

      expect(await screen.findByText('Marisol Andrade')).toBeTruthy();
      expect(screen.queryByText('Loading match events...')).toBeNull();
      expect(screen.queryByText('No events recorded yet.')).toBeNull();
    });

    it('renders an empty event array as "No events recorded yet." and nothing else (D-05)', async () => {
      renderTimeline([]);

      expect(await screen.findByText('No events recorded yet.')).toBeTruthy();
      expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    });

    it('renders three goals earliest-first even though supplied 41, 12, 34 (D-02)', async () => {
      renderTimeline([
        makeEvent({ id: 1, minute: 41, playerId: 1, playerName: 'Marisol Andrade' }),
        makeEvent({ id: 2, minute: 12, playerId: 2, playerName: 'Tobias Kessler' }),
        makeEvent({ id: 3, minute: 34, playerId: 3, playerName: 'Emil Radcliffe' }),
      ]);

      await screen.findByText('Tobias Kessler');
      const items = screen.getAllByRole('listitem');

      expect(items).toHaveLength(3);
      expect(items[0].textContent).toContain('Tobias Kessler');
      expect(items[1].textContent).toContain('Emil Radcliffe');
      expect(items[2].textContent).toContain('Marisol Andrade');
    });

    it('renders a null-minute event after all timed events, under a single divider (D-12)', async () => {
      renderTimeline([
        makeEvent({ id: 1, minute: 34, playerId: 1, playerName: 'Emil Radcliffe' }),
        makeEvent({ id: 2, minute: null, eventType: 'YELLOW_CARD', playerId: 2, playerName: 'Andres Vela' }),
      ]);

      await screen.findByText('Andres Vela');
      expect(screen.getByText(/minute not recorded/i)).toBeTruthy();

      const items = screen.getAllByRole('listitem');
      expect(items).toHaveLength(2);
      expect(items[0].textContent).toContain('Emil Radcliffe');
      expect(items[1].textContent).toContain('Andres Vela');
    });

    it('renders no divider when there are no null-minute events', async () => {
      renderTimeline([makeEvent({ id: 1, minute: 34, playerId: 1, playerName: 'Emil Radcliffe' })]);

      await screen.findByText('Emil Radcliffe');
      expect(screen.queryByText(/minute not recorded/i)).toBeNull();
    });

    it('renders a goal assist as a separate muted line under the scorer (D-10)', async () => {
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 12,
          playerId: 1,
          playerName: 'Marco Ruiz',
          assistPlayerName: 'Tom Vance',
        }),
      ]);

      const scorer = await screen.findByText('Marco Ruiz');
      const assist = await screen.findByText(/assist:/i);

      expect(scorer).toBeTruthy();
      expect(assist.textContent).toContain('Tom Vance');
      // On separate lines: the assist line is not the same element as the scorer line.
      expect(assist).not.toBe(scorer);
    });

    it('renders a guest assist when assistGuestName is supplied with no assistPlayerName', async () => {
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 12,
          playerId: 1,
          playerName: 'Marco Ruiz',
          assistPlayerName: null,
          assistGuestName: 'Guest Assister',
        }),
      ]);

      const assist = await screen.findByText(/assist:/i);
      expect(assist.textContent).toContain('Guest Assister');
      expect(assist.textContent).toContain('(guest)');
    });

    it('renders a substitution as exactly ONE entry containing both player-on and player-off names (D-09)', async () => {
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 41,
          eventType: 'SUBSTITUTION',
          playerName: 'Christopher Diaz-Fernandez',
          playerOutName: 'Sebastian Ortiz-Vance',
        }),
      ]);

      await screen.findByText(/Christopher Diaz-Fernandez/);
      const items = screen.getAllByRole('listitem');

      expect(items).toHaveLength(1);
      expect(items[0].textContent).toContain('Christopher Diaz-Fernandez');
      expect(items[0].textContent).toContain('Sebastian Ortiz-Vance');
    });

    it('wraps rather than truncates a long guest name in a substitution (D-09 worst case)', async () => {
      const longGuestName = 'Maximilian Constantinescu-Alexandrescu';
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 41,
          eventType: 'SUBSTITUTION',
          playerName: 'Jae Kim',
          playerOutGuestName: longGuestName,
        }),
      ]);

      const guestNode = await screen.findByText(new RegExp(longGuestName));
      expect(guestNode.className).not.toMatch(/truncate/);
      expect(guestNode.className).not.toMatch(/whitespace-nowrap/);
    });

    it('renders an OUT-only substitution as the outgoing name alone with an ArrowDown glyph and "Player off" label (D-97-01..04)', async () => {
      const { container } = renderTimeline([
        makeEvent({
          id: 1,
          minute: 53,
          eventType: 'SUBSTITUTION',
          playerOutName: 'Archie Fabrikant',
        }),
      ]);

      await screen.findByText('Archie Fabrikant');
      const items = screen.getAllByRole('listitem');

      expect(items).toHaveLength(1);
      expect(items[0].textContent).toContain('Archie Fabrikant');
      expect(items[0].textContent).not.toContain('←');
      expect(container.querySelector('.lucide-arrow-down')).not.toBeNull();
      expect(container.querySelector('.lucide-arrow-left-right')).toBeNull();
      expect(screen.getByText('Player off')).toBeDefined();
    });

    it('renders an own goal as "Own goal" with no scorer name, offset and dimmed (D-11)', async () => {
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 52,
          eventType: 'GOAL',
          isOwnGoal: true,
          playerName: 'Should Not Render',
        }),
      ]);

      // Exactly once: the visible primary line (D-11). The sr-only type label is
      // deliberately suppressed here — it would only repeat the visible text, making a
      // screen reader announce "Own goal" twice.
      await screen.findAllByText('Own goal');
      expect(screen.getAllByText('Own goal')).toHaveLength(1);
      expect(screen.queryByText('Should Not Render')).toBeNull();
    });

    it('renders an opponent goal as "Opponent goal" with no player name (D-11)', async () => {
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 34,
          eventType: 'GOAL',
          playerId: null,
          guestPlayerName: null,
          isOwnGoal: false,
        }),
      ]);

      // Exactly once: the visible primary line (D-11). The sr-only type label is
      // deliberately suppressed here — see the own-goal case above.
      await screen.findAllByText('Opponent goal');
      expect(screen.getAllByText('Opponent goal')).toHaveLength(1);
    });

    it('renders a yellow card with the player name plus a "Yellow card" screen-reader label', async () => {
      renderTimeline([
        makeEvent({ id: 1, minute: 60, eventType: 'YELLOW_CARD', playerName: 'Andres Vela' }),
      ]);

      expect(await screen.findByText('Andres Vela')).toBeTruthy();
      expect(screen.getByText('Yellow card')).toBeTruthy();
    });

    it('renders a red card with the player name plus a "Red card" screen-reader label', async () => {
      renderTimeline([
        makeEvent({ id: 1, minute: 71, eventType: 'RED_CARD', playerName: 'Carlos Medina' }),
      ]);

      expect(await screen.findByText('Carlos Medina')).toBeTruthy();
      expect(screen.getByText('Red card')).toBeTruthy();
    });
  });

  describe('shell treatment (D-04 — no maroon header)', () => {
    it('does not apply the shared brand-table maroon header class to any rendered element', async () => {
      const { container } = renderTimeline([
        makeEvent({ id: 1, minute: 12, eventType: 'GOAL', playerId: 1, playerName: 'Marco Ruiz' }),
      ]);

      await screen.findByText('Marco Ruiz');

      // BRAND_TABLE_HEADER_CLASS is a multi-class string (e.g. "bg-[#8b1c1c] hover:bg-[#8b1c1c] ...");
      // splitting it lets this test track the real source of truth even if the exact
      // string composition changes, rather than hardcoding a copy of the class list here.
      const headerClasses = BRAND_TABLE_HEADER_CLASS.split(' ').filter(Boolean);
      const allElements = container.querySelectorAll('*');
      allElements.forEach(el => {
        headerClasses.forEach(cls => {
          expect(el.classList.contains(cls)).toBe(false);
        });
      });
    });

    it('does not render any element with a maroon background treatment (D-04)', async () => {
      const { container } = renderTimeline([
        makeEvent({ id: 1, minute: 12, eventType: 'GOAL', playerId: 1, playerName: 'Marco Ruiz' }),
      ]);

      await screen.findByText('Marco Ruiz');

      // Guard against the literal maroon tokens on class attributes and inline background
      // styles specifically — NOT against every occurrence of the color string, because
      // the GOAL glyph legitimately strokes rgb(139, 28, 28) (same maroon, different
      // syntax, on an SVG `stroke` attribute rather than a background treatment).
      const allElements = container.querySelectorAll('*');
      allElements.forEach(el => {
        const classAttr = el.getAttribute('class') ?? '';
        expect(classAttr).not.toMatch(/8b1c1c/i);
        expect(classAttr.toLowerCase()).not.toMatch(/maroon/);

        const bgColor = (el as HTMLElement).style?.backgroundColor ?? '';
        expect(bgColor).not.toMatch(/139,\s*28,\s*28/);
        expect(bgColor.toLowerCase()).not.toMatch(/8b1c1c/);
      });

      // The outer shell itself must be the plain white rounded-md bordered container,
      // not a maroon-headed one.
      const shell = container.querySelector('.rounded-md.border.overflow-hidden');
      expect(shell).toBeTruthy();
      expect(shell?.className).toContain('bg-white');
    });
  });
});

describe('Show substitutions toggle (MATCH-12)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('a viewer unchecks Show substitutions to hide every substitution, OUT-only included, and re-checks to restore the identical timeline (SC-1, D-05, D-10)', async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'GOAL',
        minute: 12,
        playerId: 1,
        playerName: 'Marisol Andrade',
      }),
      makeEvent({
        id: 2,
        eventType: 'SUBSTITUTION',
        minute: 41,
        playerName: 'Tobias Kessler',
        playerOutName: 'Emil Radcliffe',
      }),
      makeEvent({
        id: 3,
        eventType: 'SUBSTITUTION',
        minute: 53,
        playerOutName: 'Archie Fabrikant',
      }),
      makeEvent({
        id: 4,
        eventType: 'YELLOW_CARD',
        minute: 60,
        playerName: 'Andres Vela',
      }),
    ];

    renderSectionWithEvents(events, false);

    const checkbox = await screen.findByRole('checkbox', { name: 'Show substitutions' });
    expect(checkbox.getAttribute('aria-checked')).toBe('true');

    const originalItems = screen.getAllByRole('listitem').map(li => li.textContent);
    expect(originalItems).toHaveLength(4);

    // Uncheck: every substitution disappears, OUT-only included.
    fireEvent.click(checkbox);
    let items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items.some(li => li.textContent?.includes('Marisol Andrade'))).toBe(true);
    expect(items.some(li => li.textContent?.includes('Andres Vela'))).toBe(true);
    items.forEach(li => {
      expect(li.textContent).not.toContain('Kessler');
      expect(li.textContent).not.toContain('Radcliffe');
      expect(li.textContent).not.toContain('Fabrikant');
    });

    // Re-check: identical to the original timeline, same order.
    fireEvent.click(checkbox);
    expect(checkbox.getAttribute('aria-checked')).toBe('true');
    items = screen.getAllByRole('listitem');
    expect(items.map(li => li.textContent)).toEqual(originalItems);

    // Idempotency edge (MATCH-12): a second full cycle gives the same result.
    fireEvent.click(checkbox);
    fireEvent.click(checkbox);
    items = screen.getAllByRole('listitem');
    expect(items.map(li => li.textContent)).toEqual(originalItems);
  });

  it('hiding substitutions never filters the events cache the edit grid saves from (display-only, the must_haves prohibition)', async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'GOAL',
        minute: 12,
        playerId: 1,
        playerName: 'Marisol Andrade',
      }),
      makeEvent({
        id: 2,
        eventType: 'SUBSTITUTION',
        minute: 41,
        playerName: 'Tobias Kessler',
        playerOutName: 'Emil Radcliffe',
      }),
      makeEvent({
        id: 3,
        eventType: 'SUBSTITUTION',
        minute: 53,
        playerOutName: 'Archie Fabrikant',
      }),
      makeEvent({
        id: 4,
        eventType: 'YELLOW_CARD',
        minute: 60,
        playerName: 'Andres Vela',
      }),
    ];

    const { client } = renderSectionWithEvents(events, false);
    const checkbox = await screen.findByRole('checkbox', { name: 'Show substitutions' });
    fireEvent.click(checkbox);
    await screen.findByRole('checkbox', { name: 'Show substitutions (2)' });

    // MatchEventTable seeds the edit grid's rows from this same key and saves the whole
    // match's rows on "Save events" — a filtered cache would delete hidden substitutions
    // on the next save. The cache must still hold all four events, subs included.
    const cached = client.getQueryData(queryKeys.matches.events(1)) as MatchEvent[];
    expect(cached).toHaveLength(4);
    expect(cached.filter(e => e.eventType === 'SUBSTITUTION')).toHaveLength(2);
  });

  it('a refetch while hidden keeps the new substitution hidden and updates the count (concurrency edge, MATCH-12)', async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'GOAL',
        minute: 12,
        playerId: 1,
        playerName: 'Marisol Andrade',
      }),
      makeEvent({
        id: 2,
        eventType: 'SUBSTITUTION',
        minute: 41,
        playerName: 'Tobias Kessler',
        playerOutName: 'Emil Radcliffe',
      }),
      makeEvent({
        id: 3,
        eventType: 'SUBSTITUTION',
        minute: 53,
        playerOutName: 'Archie Fabrikant',
      }),
      makeEvent({
        id: 4,
        eventType: 'YELLOW_CARD',
        minute: 60,
        playerName: 'Andres Vela',
      }),
    ];

    const { client } = renderSectionWithEvents(events, false);
    const checkbox = await screen.findByRole('checkbox', { name: 'Show substitutions' });
    fireEvent.click(checkbox);
    await screen.findByRole('checkbox', { name: 'Show substitutions (2)' });

    act(() => {
      client.setQueryData(queryKeys.matches.events(1), [
        ...events,
        makeEvent({
          id: 5,
          eventType: 'SUBSTITUTION',
          minute: 70,
          playerName: 'Jae Kim',
          playerOutName: 'Marco Ruiz',
        }),
      ]);
    });

    expect(screen.queryAllByRole('listitem').some(li => li.textContent?.includes('Jae Kim'))).toBe(
      false
    );
    const updatedCheckbox = await screen.findByRole('checkbox', {
      name: 'Show substitutions (3)',
    });
    expect(updatedCheckbox.getAttribute('aria-checked')).toBe('false');
    expect(screen.getByText('Marisol Andrade')).toBeTruthy();
    expect(screen.getByText('Andres Vela')).toBeTruthy();
  });
});

describe('hidden-state feedback (MATCH-12, D-04/D-07/D-08/D-09/D-10)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('label carries the hidden count when unchecked, and no count when checked (D-07)', async () => {
    const events: MatchEvent[] = [
      makeEvent({ id: 1, eventType: 'GOAL', minute: 10, playerId: 1, playerName: 'Marco Ruiz' }),
      makeEvent({
        id: 2,
        eventType: 'SUBSTITUTION',
        minute: 20,
        playerName: 'Player A',
        playerOutName: 'Player B',
      }),
      makeEvent({
        id: 3,
        eventType: 'SUBSTITUTION',
        minute: 30,
        playerName: 'Player C',
        playerOutName: 'Player D',
      }),
      makeEvent({ id: 4, eventType: 'SUBSTITUTION', minute: 40, playerOutName: 'Player E' }),
    ];

    const hidden = renderTimeline(events, {
      showSubstitutions: false,
      onShowSubstitutionsChange: vi.fn(),
    });
    const hiddenCheckbox = await screen.findByRole('checkbox', { name: 'Show substitutions (3)' });
    expect(hiddenCheckbox.getAttribute('aria-checked')).toBe('false');
    hidden.unmount();

    renderTimeline(events, { showSubstitutions: true, onShowSubstitutionsChange: vi.fn() });
    expect(await screen.findByRole('checkbox', { name: 'Show substitutions' })).toBeTruthy();
    expect(screen.queryByRole('checkbox', { name: /\(/ })).toBeNull();
  });

  it('clicking the checkbox calls onShowSubstitutionsChange exactly once with the negated value', async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'SUBSTITUTION',
        minute: 10,
        playerName: 'Player A',
        playerOutName: 'Player B',
      }),
    ];

    const onChangeFromChecked = vi.fn();
    const checked = renderTimeline(events, {
      showSubstitutions: true,
      onShowSubstitutionsChange: onChangeFromChecked,
    });
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Show substitutions' }));
    expect(onChangeFromChecked).toHaveBeenCalledTimes(1);
    expect(onChangeFromChecked).toHaveBeenCalledWith(false);
    checked.unmount();

    const onChangeFromUnchecked = vi.fn();
    renderTimeline(events, {
      showSubstitutions: false,
      onShowSubstitutionsChange: onChangeFromUnchecked,
    });
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Show substitutions (1)' }));
    expect(onChangeFromUnchecked).toHaveBeenCalledTimes(1);
    expect(onChangeFromUnchecked).toHaveBeenCalledWith(true);
  });

  it("shows the D-08 hidden-only line when hiding subs leaves no events, keeping the checkbox visible", async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'SUBSTITUTION',
        minute: 10,
        playerName: 'Player A',
        playerOutName: 'Player B',
      }),
      makeEvent({ id: 2, eventType: 'SUBSTITUTION', minute: 20, playerOutName: 'Player C' }),
    ];

    renderTimeline(events, { showSubstitutions: false, onShowSubstitutionsChange: vi.fn() });

    expect(await screen.findByText("Only substitutions recorded — they're hidden.")).toBeTruthy();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByRole('checkbox', { name: 'Show substitutions (2)' })).toBeTruthy();
    expect(screen.queryByText('No events recorded yet.')).toBeNull();
  });

  it('renders no checkbox for a match with zero substitutions, and none for a truly empty match (D-04)', async () => {
    const events: MatchEvent[] = [
      makeEvent({ id: 1, eventType: 'GOAL', minute: 10, playerId: 1, playerName: 'Marco Ruiz' }),
      makeEvent({ id: 2, eventType: 'YELLOW_CARD', minute: 20, playerName: 'Andres Vela' }),
      makeEvent({ id: 3, eventType: 'RED_CARD', minute: 30, playerName: 'Carlos Medina' }),
    ];

    const withEvents = renderTimeline(events, {
      showSubstitutions: true,
      onShowSubstitutionsChange: vi.fn(),
    });
    await screen.findByText('Marco Ruiz');
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    withEvents.unmount();

    renderTimeline([], { showSubstitutions: true, onShowSubstitutionsChange: vi.fn() });
    expect(await screen.findByText('No events recorded yet.')).toBeTruthy();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('the "minute not recorded" divider follows the filter (D-09)', async () => {
    const subOnlyUntimed: MatchEvent[] = [
      makeEvent({ id: 1, eventType: 'GOAL', minute: 34, playerId: 1, playerName: 'Marco Ruiz' }),
      makeEvent({
        id: 2,
        eventType: 'SUBSTITUTION',
        minute: null,
        playerName: 'Player A',
        playerOutName: 'Player B',
      }),
    ];

    const hidden = renderTimeline(subOnlyUntimed, {
      showSubstitutions: false,
      onShowSubstitutionsChange: vi.fn(),
    });
    await screen.findByText('Marco Ruiz');
    expect(screen.queryByText(/minute not recorded/i)).toBeNull();
    hidden.unmount();

    const shown = renderTimeline(subOnlyUntimed, {
      showSubstitutions: true,
      onShowSubstitutionsChange: vi.fn(),
    });
    await screen.findByText('Marco Ruiz');
    expect(screen.getByText(/minute not recorded/i)).toBeTruthy();
    shown.unmount();

    const mixedUntimed: MatchEvent[] = [
      makeEvent({ id: 1, eventType: 'GOAL', minute: 34, playerId: 1, playerName: 'Marco Ruiz' }),
      makeEvent({ id: 2, eventType: 'YELLOW_CARD', minute: null, playerName: 'Andres Vela' }),
      makeEvent({
        id: 3,
        eventType: 'SUBSTITUTION',
        minute: null,
        playerName: 'Player C',
        playerOutName: 'Player D',
      }),
    ];

    renderTimeline(mixedUntimed, { showSubstitutions: false, onShowSubstitutionsChange: vi.fn() });
    await screen.findByText('Andres Vela');
    expect(screen.getByText(/minute not recorded/i)).toBeTruthy();
    const items = screen.getAllByRole('listitem');
    expect(items[items.length - 1].textContent).toContain('Andres Vela');
  });

  it('goals (scored, own and opponent), yellow and red cards render identically in both states (SC-3, D-10)', async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'GOAL',
        minute: 5,
        playerId: 1,
        playerName: 'Marisol Andrade',
        assistPlayerName: 'Tom Vance',
      }),
      makeEvent({
        id: 2,
        eventType: 'GOAL',
        minute: 10,
        isOwnGoal: true,
        playerName: 'Should Not Render',
      }),
      makeEvent({ id: 3, eventType: 'GOAL', minute: 15 }), // opponent goal (default fields)
      makeEvent({ id: 4, eventType: 'YELLOW_CARD', minute: 20, playerName: 'Andres Vela' }),
      makeEvent({ id: 5, eventType: 'RED_CARD', minute: 25, playerName: 'Carlos Medina' }),
      makeEvent({
        id: 6,
        eventType: 'SUBSTITUTION',
        minute: 30,
        playerName: 'Player A',
        playerOutName: 'Player B',
      }),
      makeEvent({ id: 7, eventType: 'SUBSTITUTION', minute: 35, playerOutName: 'Player C' }),
    ];

    const hidden = renderTimeline(events, {
      showSubstitutions: false,
      onShowSubstitutionsChange: vi.fn(),
    });
    await screen.findByText('Marisol Andrade');
    const hiddenItems = screen.getAllByRole('listitem');
    expect(hiddenItems).toHaveLength(5);
    expect(screen.getByText('Own goal')).toBeTruthy();
    expect(screen.getByText('Opponent goal')).toBeTruthy();
    expect(screen.getByText(/assist:/i)).toBeTruthy();
    expect(screen.getByText('Yellow card')).toBeTruthy();
    expect(screen.getByText('Red card')).toBeTruthy();
    const hiddenTextContent = hiddenItems.map(li => li.textContent);
    hidden.unmount();

    renderTimeline(events, { showSubstitutions: true, onShowSubstitutionsChange: vi.fn() });
    await screen.findByText('Marisol Andrade');
    const shownItems = screen.getAllByRole('listitem');
    expect(shownItems).toHaveLength(7);
    // Fixtures are minute-ordered so the sub events (minutes 30, 35) sort last;
    // the first 5 shown rows are exactly the non-substitution rows.
    const nonSubShownTextContent = shownItems.slice(0, 5).map(li => li.textContent);
    expect(hiddenTextContent).toEqual(nonSubShownTextContent);
  });
});

describe('substitutions-hidden live region and unified message path (MATCH-13, MATCH-15)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps the checkbox row and its live region as the same nodes across the toggle on a substitutions-only match, announcing "2 substitutions hidden" only while hidden (D-03, D-06, D-07)', async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'SUBSTITUTION',
        minute: 41,
        playerName: 'Tobias Kessler',
        playerOutName: 'Emil Radcliffe',
      }),
      makeEvent({
        id: 2,
        eventType: 'SUBSTITUTION',
        minute: 53,
        playerOutName: 'Archie Fabrikant',
      }),
    ];

    renderSectionWithEvents(events);

    const checkbox = await screen.findByRole('checkbox', { name: 'Show substitutions' });
    const row = checkbox.closest('div');
    const region = screen.getByRole('status');

    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.className).toContain('sr-only');
    expect(region.textContent).toBe('');
    expect(row?.contains(region)).toBe(true);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);

    fireEvent.click(checkbox);

    expect(await screen.findByText("Only substitutions recorded — they're hidden.")).toBeTruthy();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(
      screen.getByRole('checkbox', { name: 'Show substitutions (2)' }).closest('div'),
    ).toBe(row);
    expect(screen.getByRole('status')).toBe(region);
    expect(region.textContent).toBe('2 substitutions hidden');

    fireEvent.click(checkbox);

    expect(await screen.findByRole('checkbox', { name: 'Show substitutions' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('checkbox', { name: 'Show substitutions' }).closest('div')).toBe(row);
    expect(screen.getByRole('status')).toBe(region);
    expect(region.textContent).toBe('');
  });

  it('announces the pluralized count on a mixed match and follows a refetch while hidden (D-05, D-07)', async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'GOAL',
        minute: 12,
        playerId: 1,
        playerName: 'Marisol Andrade',
      }),
      makeEvent({
        id: 2,
        eventType: 'SUBSTITUTION',
        minute: 41,
        playerName: 'Tobias Kessler',
        playerOutName: 'Emil Radcliffe',
      }),
      makeEvent({
        id: 3,
        eventType: 'SUBSTITUTION',
        minute: 53,
        playerOutName: 'Archie Fabrikant',
      }),
      makeEvent({
        id: 4,
        eventType: 'YELLOW_CARD',
        minute: 60,
        playerName: 'Andres Vela',
      }),
    ];

    const { client } = renderSectionWithEvents(events);
    const checkbox = await screen.findByRole('checkbox', { name: 'Show substitutions' });
    fireEvent.click(checkbox);

    expect(await screen.findByRole('checkbox', { name: 'Show substitutions (2)' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('2 substitutions hidden');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);

    act(() => {
      client.setQueryData(queryKeys.matches.events(1), [
        ...events,
        makeEvent({
          id: 5,
          eventType: 'SUBSTITUTION',
          minute: 70,
          playerName: 'Jae Kim',
          playerOutName: 'Marco Ruiz',
        }),
      ]);
    });

    expect(await screen.findByRole('checkbox', { name: 'Show substitutions (3)' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('3 substitutions hidden');

    fireEvent.click(screen.getByRole('checkbox', { name: 'Show substitutions (3)' }));
    expect(await screen.findByRole('checkbox', { name: 'Show substitutions' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('uses the singular form for one hidden substitution on a single-substitution match, with the hidden-only message (D-05, D-06)', async () => {
    const events: MatchEvent[] = [
      makeEvent({
        id: 1,
        eventType: 'SUBSTITUTION',
        minute: 10,
        playerOutName: 'Archie Fabrikant',
      }),
    ];

    renderSectionWithEvents(events);
    const checkbox = await screen.findByRole('checkbox', { name: 'Show substitutions' });
    fireEvent.click(checkbox);

    expect(await screen.findByText("Only substitutions recorded — they're hidden.")).toBeTruthy();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByRole('checkbox', { name: 'Show substitutions (1)' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('1 substitution hidden');
  });

  it('renders no live region for a match with no substitutions or no events (Phase 104 D-04 unchanged, MATCH-15 empty edge)', async () => {
    const withGoal = renderTimeline([
      makeEvent({ id: 1, eventType: 'GOAL', minute: 10, playerId: 1, playerName: 'Marco Ruiz' }),
    ]);
    await screen.findByText('Marco Ruiz');
    expect(screen.queryByRole('status')).toBeNull();
    withGoal.unmount();

    renderTimeline([]);
    await screen.findByText('No events recorded yet.');
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });
});
