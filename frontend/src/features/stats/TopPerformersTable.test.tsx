import { render, screen, within, fireEvent } from '@testing-library/react';
import { TopPerformersTable, rankPlayers, TOP_PERFORMERS_EMPTY_COPY } from './TopPerformersTable';
import { avatarColorClass } from '@/features/roster/PlayerAvatar';
import { BRAND_ACCENT_TEXT_CLASS } from '@/components/ui/brand-table';
import type { AggregateStat, TopPerformerRow } from '@/types/stats';

function makeStat(overrides: Partial<AggregateStat> & { playerId: number; playerName: string }): AggregateStat {
  return {
    appearances: 1,
    goals: 0,
    assists: 0,
    minutesPlayed: 90,
    minPerGame: 90,
    pctMinutes: 100,
    ...overrides,
  };
}

// Locates the card wrapper as the parent of the title node — the category label div is the
// card wrapper's first direct child (see TopPerformersTable.tsx), so a player who appears in
// both cards (has both goals and assists) never gets ambiguously matched.
function cardFor(title: string): HTMLElement {
  return screen.getByText(title).parentElement as HTMLElement;
}

// Rank-group grid divs, in DOM order, within a card. classList.contains treats the whole
// Tailwind arbitrary-value string as one token, so no CSS-selector bracket-escaping is needed.
function rankGroupsIn(card: HTMLElement): HTMLElement[] {
  return Array.from(card.querySelectorAll('div')).filter(el =>
    el.classList.contains('grid-cols-[2rem_2rem_1fr]')
  ) as HTMLElement[];
}

describe('rankPlayers', () => {
  it('ranks by distinct value descending; equal values merge into one rank (8, 5, 5, 3 -> 1st=8, 2nd=5 shared, 3rd=3)', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 8 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 5 }),
      makeStat({ playerId: 3, playerName: 'Carol', goals: 5 }),
      makeStat({ playerId: 4, playerName: 'Dan', goals: 3 }),
    ];
    const ranks = rankPlayers(data, 'goals');
    expect(ranks).toHaveLength(3);
    expect(ranks[0]).toMatchObject({ ordinal: '1st', value: 8 });
    expect(ranks[0].players.map(p => p.playerId)).toEqual([1]);
    expect(ranks[1]).toMatchObject({ ordinal: '2nd', value: 5 });
    expect(ranks[1].players.map(p => p.playerId)).toEqual([2, 3]);
    expect(ranks[2]).toMatchObject({ ordinal: '3rd', value: 3 });
    expect(ranks[2].players.map(p => p.playerId)).toEqual([4]);
  });

  it('excludes players on 0 for that stat; an all-zero input and an empty input both return []', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 0 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 4 }),
    ];
    expect(rankPlayers(data, 'goals').flatMap(r => r.players.map(p => p.playerId))).toEqual([2]);
    expect(rankPlayers([makeStat({ playerId: 1, playerName: 'Alice', goals: 0 })], 'goals')).toEqual([]);
    expect(rankPlayers([], 'goals')).toEqual([]);
  });

  it('returns exactly two ranks when only two distinct non-zero values exist (no placeholder rank)', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 6 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 2 }),
    ];
    expect(rankPlayers(data, 'goals')).toHaveLength(2);
  });

  it('caps at the top five distinct values when six distinct values exist (9, 7, 5, 3, 2, 1 -> only 9, 7, 5, 3, 2)', () => {
    const data: AggregateStat[] = [9, 7, 5, 3, 2, 1].map((goals, i) =>
      makeStat({ playerId: i + 1, playerName: `P${i}`, goals })
    );
    const ranks = rankPlayers(data, 'goals');
    expect(ranks.map(r => r.value)).toEqual([9, 7, 5, 3, 2]);
    expect(ranks.map(r => r.ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '5th']);
  });

  it('sorts tied players by name with localeCompare (locale-aware, not code-unit order) and ascending playerId as the tiebreak for identical names', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 3, playerName: 'Zoe', goals: 4 }),
      makeStat({ playerId: 1, playerName: 'adam', goals: 4 }),
      makeStat({ playerId: 2, playerName: 'Mia', goals: 4 }),
      makeStat({ playerId: 5, playerName: 'Sam', goals: 4 }),
      makeStat({ playerId: 4, playerName: 'Sam', goals: 4 }),
    ];
    const ranks = rankPlayers(data, 'goals');
    expect(ranks[0].players.map(p => p.playerName)).toEqual(['adam', 'Mia', 'Sam', 'Sam', 'Zoe']);
    const samIds = ranks[0].players.filter(p => p.playerName === 'Sam').map(p => p.playerId);
    expect(samIds).toEqual([4, 5]);
  });

  it('leaves the input array order unchanged after the call', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 3, playerName: 'Zoe', goals: 4 }),
      makeStat({ playerId: 1, playerName: 'adam', goals: 8 }),
      makeStat({ playerId: 2, playerName: 'Mia', goals: 2 }),
    ];
    const before = data.map(d => d.playerId);
    rankPlayers(data, 'goals');
    expect(data.map(d => d.playerId)).toEqual(before);
  });
});

describe('TopPerformersTable', () => {
  // Test 1 (rewritten per D-07): the singular/plural flip is removed — titles are always plural.
  it('renders the fixed plural titles Top Scorers and Top Assisters even when one player leads each', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 5, assists: 3 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 3, assists: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorers')).toBeDefined();
    expect(screen.getByText('Top Assisters')).toBeDefined();
    expect(screen.queryByText('Top Scorer')).toBeNull();
    expect(screen.queryByText('Top Assister')).toBeNull();
    expect(within(cardFor('Top Scorers')).getByText('Alice')).toBeDefined();
    expect(within(cardFor('Top Scorers')).getByText('5')).toBeDefined();
  });

  // Test 2: three players tied on assists stack as three separate name rows — never comma-joined.
  it('stacks three tied assisters as three separate name rows, never comma-joined', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 4, playerName: 'GoalLeader', goals: 10, assists: 0 }),
      makeStat({ playerId: 1, playerName: 'P1', goals: 2, assists: 3 }),
      makeStat({ playerId: 2, playerName: 'P2', goals: 2, assists: 3 }),
      makeStat({ playerId: 3, playerName: 'P3', goals: 1, assists: 3 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Assisters')).toBeDefined();

    const assisterCard = cardFor('Top Assisters');
    expect(within(assisterCard).getByText('P1')).toBeDefined();
    expect(within(assisterCard).getByText('P2')).toBeDefined();
    expect(within(assisterCard).getByText('P3')).toBeDefined();

    // Negative assertion: no single node's text is a comma-joined pair/triple — a regression
    // back to concatenation must go red here, not merely change which query matches.
    expect(screen.queryByText('P1, P2, P3')).toBeNull();
    expect(screen.queryByText('P1, P2')).toBeNull();
    expect(screen.queryByText(/,/)).toBeNull();
  });

  // Test 3 (flipped to plural per D-07)
  it('hides the scorer card when all goals are 0 but shows the assister card when assists > 0', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 0, assists: 2 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 0, assists: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.queryByText('Top Scorer')).toBeNull();
    expect(screen.queryByText('Top Scorers')).toBeNull();
    expect(screen.getByText('Top Assisters')).toBeDefined();
    expect(within(cardFor('Top Assisters')).getByText('Alice')).toBeDefined();
  });

  // Test 4 (flipped to plural per D-07)
  it('hides the assister card when all assists are 0 but shows the scorer card when goals > 0', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 3, assists: 0 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 1, assists: 0 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorers')).toBeDefined();
    expect(screen.queryByText('Top Assister')).toBeNull();
    expect(screen.queryByText('Top Assisters')).toBeNull();
  });

  // Test 5 (unchanged subject, D-08 empty-state card)
  it('renders the empty-state copy when both top goals and top assists are 0, with non-empty data', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 0, assists: 0 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('No goals or assists recorded yet.')).toBeDefined();
    expect(screen.queryByText('Top Scorers')).toBeNull();
    expect(screen.queryByText('Top Assisters')).toBeNull();
  });

  // Test 6 (unchanged): empty data array — component still returns null.
  it('returns null for empty data', () => {
    const { container } = render(<TopPerformersTable data={[]} />);
    expect(container.firstChild).toBeNull();
  });

  // Test 7 (flipped to plural, scoped with within per D-07/D-01 note)
  it('handles a mixed scenario: a solo goal leader and tied assisters, both card titles plural', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 7, assists: 4 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 3, assists: 4 }),
      makeStat({ playerId: 3, playerName: 'Carol', goals: 1, assists: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorers')).toBeDefined();
    expect(within(cardFor('Top Scorers')).getByText('Alice')).toBeDefined();
    expect(screen.getByText('Top Assisters')).toBeDefined();
    expect(within(cardFor('Top Assisters')).getByText('Bob')).toBeDefined();
    expect(screen.queryByText('Alice, Bob')).toBeNull();
  });

  // Test 8 (D-12/D-13): identity first, class presence only as confirmation — see CLAUDE.md
  // "UI Components" (G-82-B, Phase 87 CR-01). Extended to also prove the grid row is not the
  // truncating element.
  it('renders the truncating name element as an inner SPAN that is NOT the flex row, grid row, or a button', () => {
    const longName = 'UltraUltraUltraUltraUltraUltra12'; // 32 characters
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: longName, goals: 4, assists: 0 }),
    ];
    render(<TopPerformersTable data={data} />);

    const nameEl = screen.getByText(longName);

    // Identity first.
    expect(nameEl.tagName).toBe('SPAN');
    expect(nameEl.tagName).not.toBe('BUTTON');
    expect(nameEl.closest('button')).toBeNull();
    expect(nameEl.getAttribute('data-slot')).not.toBe('badge');

    // The truncating node is the child, never the flex row that also holds the avatar.
    const flexRow = nameEl.parentElement!;
    expect(Array.from(flexRow.classList)).toContain('flex');
    expect(Array.from(nameEl.classList)).not.toContain('flex');

    // Nor the grid row that holds marker/value/name columns.
    const gridRow = flexRow.parentElement!;
    expect(Array.from(gridRow.classList)).toContain('grid');
    expect(Array.from(nameEl.classList)).not.toContain('grid');

    // Only then, class presence — as confirmation, never as the sole assertion.
    expect(nameEl.classList.contains('truncate')).toBe(true);

    // 142 UI-REVIEW: the full name is recoverable on hover, and the avatar initials beside it are
    // hidden from assistive tech so the name is not read twice.
    expect(nameEl.getAttribute('title')).toBe(longName);
    const avatar = flexRow.firstElementChild!;
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
  });

  // Test 9 (D-02/WR-01): loop across all five ranks of one card — not just one tied group.
  it('renders every rank\'s avatar with exactly avatarColorClass(playerId), across all five ranks', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 8 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 5 }),
      makeStat({ playerId: 3, playerName: 'Carol', goals: 5 }),
      makeStat({ playerId: 4, playerName: 'Dan', goals: 3 }),
      makeStat({ playerId: 5, playerName: 'Eve', goals: 2 }),
      makeStat({ playerId: 6, playerName: 'Finn', goals: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    const card = cardFor('Top Scorers');

    for (const [playerId, playerName] of [
      [1, 'Alice'],
      [2, 'Bob'],
      [3, 'Carol'],
      [4, 'Dan'],
      [5, 'Eve'],
      [6, 'Finn'],
    ] as const) {
      const nameEl = within(card).getByText(playerName);
      const row = nameEl.parentElement!; // the flex row holding both avatar + name spans
      const avatarEl = row.firstElementChild as HTMLElement;
      expect(avatarEl).not.toBe(nameEl);
      expect(avatarEl.classList.contains(avatarColorClass(playerId))).toBe(true);
    }
  });

  // STAT-18/STAT-22 core: goals 9, 7, 7, 5, 3, 2, 1 render exactly one each of 1st-5th, no 6th,
  // the sixth distinct total and its player cut, and the tied 2nd-place players in alphabetical
  // DOM order.
  it('STAT-18/STAT-22: renders 1st/2nd/3rd/4th/5th (no 6th) with correct values and alphabetical tie order', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 9 }),
      makeStat({ playerId: 2, playerName: 'Carol', goals: 7 }),
      makeStat({ playerId: 3, playerName: 'Bob', goals: 7 }),
      makeStat({ playerId: 4, playerName: 'Dan', goals: 5 }),
      makeStat({ playerId: 5, playerName: 'Eve', goals: 3 }),
      makeStat({ playerId: 6, playerName: 'Finn', goals: 2 }),
      makeStat({ playerId: 7, playerName: 'Gwen', goals: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    const card = cardFor('Top Scorers');

    for (const ordinal of ['1st', '2nd', '3rd', '4th', '5th']) {
      expect(within(card).getByText(ordinal)).toBeDefined();
    }
    expect(within(card).queryByText('6th')).toBeNull();
    for (const value of ['9', '7', '5', '3', '2']) {
      expect(within(card).getByText(value)).toBeDefined();
    }
    expect(within(card).queryByText('1')).toBeNull();
    expect(within(card).queryByText('Gwen')).toBeNull();

    const nameSpans = Array.from(card.querySelectorAll('span.truncate')).map(el => el.textContent);
    expect(nameSpans).toEqual(['Alice', 'Bob', 'Carol', 'Dan', 'Eve', 'Finn']);
  });

  // D-03/D-04: ordinal and value render exactly once per tied rank; every later tied row leaves
  // two empty aria-hidden spacer cells so the name column stays aligned.
  it('D-03/D-04: ordinal and value render once per tied rank, with empty spacer cells on later rows', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Bob', goals: 5 }),
      makeStat({ playerId: 2, playerName: 'Amy', goals: 5 }),
    ];
    render(<TopPerformersTable data={data} />);
    const card = cardFor('Top Scorers');

    expect(within(card).getAllByText('1st')).toHaveLength(1);
    expect(within(card).getAllByText('5')).toHaveLength(1);

    const [rankGroup] = rankGroupsIn(card);
    const cells = Array.from(rankGroup.children);
    expect(cells).toHaveLength(6); // 2 tied players * 3 cells (marker, value, name row)
    expect(cells[3].getAttribute('aria-hidden')).toBe('true');
    expect(cells[3].textContent).toBe('');
    expect(cells[4].getAttribute('aria-hidden')).toBe('true');
    expect(cells[4].textContent).toBe('');
  });

  // D-01 (extended to five places by Phase 137 D-02): all five ranks' markers share one className,
  // and so do all five ranks' values — no rank is visually dominant. The marker is
  // muted-foreground, never the brand accent color.
  it('D-01: all rank markers and all rank values share identical classNames; markers are muted, not accent', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 9 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 7 }),
      makeStat({ playerId: 3, playerName: 'Carol', goals: 5 }),
      makeStat({ playerId: 4, playerName: 'Dan', goals: 3 }),
      makeStat({ playerId: 5, playerName: 'Eve', goals: 2 }),
    ];
    render(<TopPerformersTable data={data} />);
    const card = cardFor('Top Scorers');

    const markers = ['1st', '2nd', '3rd', '4th', '5th'].map(t => within(card).getByText(t));
    const markerClassNames = markers.map(m => m.className);
    expect(new Set(markerClassNames).size).toBe(1);
    expect(markerClassNames[0]).toContain('text-muted-foreground');
    expect(markerClassNames[0]).not.toContain(BRAND_ACCENT_TEXT_CLASS);

    const values = ['9', '7', '5', '3', '2'].map(v => within(card).getByText(v));
    const valueClassNames = values.map(v => v.className);
    expect(new Set(valueClassNames).size).toBe(1);
  });

  // D-05: no unit word ("goals"/"assists") renders anywhere in a populated card — the title
  // alone carries it. Substring match (not queryByText's exact full-node match), so a regression
  // like `<span>{rank.value} goals</span>` reading "5 goals" is caught. Scoped to the rank rows,
  // so the card titles and the section heading are never part of the checked text.
  // Text nodes are joined with a space rather than read via element.textContent: textContent
  // concatenates adjacent nodes with no separator ("1st5 goalsAAlice"), which glues the unit to
  // the next span's text so the trailing \b never matches and the test stays green on the defect.
  it('D-05: no unit word renders in a populated card', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 5, assists: 3 }),
    ];
    render(<TopPerformersTable data={data} />);
    for (const title of ['Top Scorers', 'Top Assisters']) {
      const rows = rankGroupsIn(cardFor(title));
      expect(rows.length).toBeGreaterThan(0);
      const textNodes: string[] = [];
      for (const row of rows) {
        const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) textNodes.push(walker.currentNode.nodeValue ?? '');
      }
      const rowText = textNodes.join(' ');
      expect(rowText).not.toMatch(/\bgoals?\b/i);
      expect(rowText).not.toMatch(/\bassists?\b/i);
    }
  });
});

// Task 2 (TDD): per-rank "+N more" / "Show less" expansion, capped at VISIBLE_NAMES_PER_RANK.
describe('TopPerformersTable "+N more" expansion', () => {
  // Behavior Test 1 (boundary, STAT-19)
  it('renders no control for exactly 3 tied players, and a "+1 more" control for 4', () => {
    const threeTied: AggregateStat[] = ['Alice', 'Bob', 'Carol'].map((name, i) =>
      makeStat({ playerId: i + 1, playerName: name, goals: 5 })
    );
    const { rerender } = render(<TopPerformersTable data={threeTied} />);
    let card = cardFor('Top Scorers');
    expect(within(card).queryByRole('button')).toBeNull();
    expect(card.querySelectorAll('span.truncate')).toHaveLength(3);
    // 105 IN-02: no toggle, so no description element either.
    expect(card.querySelector('[hidden]')).toBeNull();

    const fourTied: AggregateStat[] = ['Alice', 'Bob', 'Carol', 'Dan'].map((name, i) =>
      makeStat({ playerId: i + 1, playerName: name, goals: 5 })
    );
    rerender(<TopPerformersTable data={fourTied} />);
    card = cardFor('Top Scorers');
    expect(within(card).getByRole('button', { name: '+1 more', description: 'top scorer tied at 5 goals' })).toBeDefined();
    expect(card.querySelectorAll('span.truncate')).toHaveLength(3);
  });

  // Behavior Test 2 (exact count, D-09)
  it('renders the first 3 alphabetically plus the exact hidden count for 5 tied players supplied out of order', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 5, playerName: 'Zoe', goals: 5 }),
      makeStat({ playerId: 1, playerName: 'Vic', goals: 5 }),
      makeStat({ playerId: 4, playerName: 'Yara', goals: 5 }),
      makeStat({ playerId: 2, playerName: 'Wade', goals: 5 }),
      makeStat({ playerId: 3, playerName: 'Xena', goals: 5 }),
    ];
    render(<TopPerformersTable data={data} />);
    const card = cardFor('Top Scorers');
    const names = Array.from(card.querySelectorAll('span.truncate')).map(el => el.textContent);
    expect(names).toEqual(['Vic', 'Wade', 'Xena']);
    expect(within(card).queryByText('Yara')).toBeNull();
    expect(within(card).queryByText('Zoe')).toBeNull();
    expect(within(card).getByRole('button', { name: '+2 more', description: 'top scorers tied at 5 goals' })).toBeDefined();
  });

  // Behavior Test 3 (expand and collapse, D-10)
  it('expands to show all tied players in alphabetical order, then collapses back to the first 3', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 5, playerName: 'Zoe', goals: 5 }),
      makeStat({ playerId: 1, playerName: 'Vic', goals: 5 }),
      makeStat({ playerId: 4, playerName: 'Yara', goals: 5 }),
      makeStat({ playerId: 2, playerName: 'Wade', goals: 5 }),
      makeStat({ playerId: 3, playerName: 'Xena', goals: 5 }),
    ];
    render(<TopPerformersTable data={data} />);
    const card = cardFor('Top Scorers');
    const toggle = within(card).getByRole('button', { name: '+2 more', description: 'top scorers tied at 5 goals' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(toggle);
    const expandedNames = Array.from(card.querySelectorAll('span.truncate')).map(el => el.textContent);
    expect(expandedNames).toEqual(['Vic', 'Wade', 'Xena', 'Yara', 'Zoe']);
    const collapseButton = within(card).getByRole('button', { name: 'Show less', description: 'top scorers tied at 5 goals' });
    expect(collapseButton.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(collapseButton);
    const collapsedNames = Array.from(card.querySelectorAll('span.truncate')).map(el => el.textContent);
    expect(collapsedNames).toEqual(['Vic', 'Wade', 'Xena']);
    const reopenButton = within(card).getByRole('button', { name: '+2 more', description: 'top scorers tied at 5 goals' });
    expect(reopenButton.getAttribute('aria-expanded')).toBe('false');
  });

  // Behavior Test 4 (per rank, D-11). Also pins the STAT-20 adjacency and ordering edges.
  it('expands only the clicked rank, leaving overflowing ranks in the same card and the other card collapsed', () => {
    const data: AggregateStat[] = [
      ...['A', 'B', 'C', 'D'].map((name, i) =>
        makeStat({ playerId: i + 1, playerName: name, goals: 3, assists: 0 })
      ),
      ...['E', 'F', 'G', 'H'].map((name, i) =>
        makeStat({ playerId: i + 5, playerName: name, goals: 1, assists: 3 })
      ),
    ];
    render(<TopPerformersTable data={data} />);
    const scorerCard = cardFor('Top Scorers');
    const assisterCard = cardFor('Top Assisters');

    // Ordering edge: the two overflowing scorer ranks (3 goals, 1 goal) are described for their
    // own rank, in DOM order. The name is the same '+1 more' on both (G-143-2), so the
    // description tells them apart.
    const scorerToggles = within(scorerCard).getAllByRole('button');
    expect(scorerToggles).toHaveLength(2);
    expect(scorerToggles[0]).toBe(
      within(scorerCard).getByRole('button', { name: '+1 more', description: 'top scorer tied at 3 goals' })
    );
    expect(scorerToggles[1]).toBe(
      within(scorerCard).getByRole('button', { name: '+1 more', description: 'top scorer tied at 1 goal' })
    );
    const assisterToggle = within(assisterCard).getByRole('button', {
      name: '+1 more',
      description: 'top assister tied at 3 assists',
    });

    // Adjacency edge: every toggle rendered on the podium has its own description element.
    // IN-01 (105-REVIEW.md): pin the count independently of the uniqueness check, so a
    // regression rendering a 4th toggle that reuses an id can't hide behind a set size that
    // still happens to equal 3.
    const allToggles = screen.getAllByRole('button');
    expect(allToggles).toHaveLength(3);
    const describedBy = allToggles.map(t => t.getAttribute('aria-describedby'));
    expect(describedBy.every(id => id !== null && id !== '')).toBe(true);
    expect(new Set(describedBy).size).toBe(3);
    // Each name-and-description pair resolves to exactly one button page-wide (getByRole throws
    // on a duplicate).
    for (const description of [
      'top scorer tied at 3 goals',
      'top scorer tied at 1 goal',
      'top assister tied at 3 assists',
    ]) {
      expect(screen.getByRole('button', { name: '+1 more', description })).toBeDefined();
    }

    fireEvent.click(scorerToggles[0]);

    expect(
      within(scorerCard).getByRole('button', { name: 'Show less', description: 'top scorers tied at 3 goals' })
    ).toBeDefined();
    expect(
      within(scorerCard)
        .getByRole('button', { name: '+1 more', description: 'top scorer tied at 1 goal' })
        .getAttribute('aria-expanded')
    ).toBe('false');
    expect(assisterToggle.getAttribute('aria-expanded')).toBe('false');
  });

  // Behavior Test 5 (reset, D-12)
  it('resets an expanded rank to collapsed whenever the data prop changes', () => {
    const initial: AggregateStat[] = [
      makeStat({ playerId: 5, playerName: 'Zoe', goals: 5 }),
      makeStat({ playerId: 1, playerName: 'Vic', goals: 5 }),
      makeStat({ playerId: 4, playerName: 'Yara', goals: 5 }),
      makeStat({ playerId: 2, playerName: 'Wade', goals: 5 }),
      makeStat({ playerId: 3, playerName: 'Xena', goals: 5 }),
    ];
    const { rerender } = render(<TopPerformersTable data={initial} />);
    let card = cardFor('Top Scorers');
    fireEvent.click(within(card).getByRole('button', { name: '+2 more', description: 'top scorers tied at 5 goals' }));
    expect(within(card).getByRole('button', { name: 'Show less', description: 'top scorers tied at 5 goals' })).toBeDefined();

    const withSixthPlayer: AggregateStat[] = [
      ...initial,
      makeStat({ playerId: 6, playerName: 'Uma', goals: 5 }),
    ];
    rerender(<TopPerformersTable data={withSixthPlayer} />);
    card = cardFor('Top Scorers');
    const names = Array.from(card.querySelectorAll('span.truncate')).map(el => el.textContent);
    expect(names).toEqual(['Uma', 'Vic', 'Wade']);
    expect(within(card).getByRole('button', { name: '+3 more', description: 'top scorers tied at 5 goals' })).toBeDefined();
    expect(within(card).queryByRole('button', { name: 'Show less' })).toBeNull();
  });

  // Behavior Test 6 (button identity, D-13)
  it('renders the control as a real, focusable BUTTON with no truncate class and no player-name ancestry', () => {
    const data: AggregateStat[] = ['Alice', 'Bob', 'Carol', 'Dan'].map((name, i) =>
      makeStat({ playerId: i + 1, playerName: name, goals: 5 })
    );
    render(<TopPerformersTable data={data} />);
    const card = cardFor('Top Scorers');
    const toggle = within(card).getByRole('button', { name: '+1 more', description: 'top scorer tied at 5 goals' });

    expect(toggle.tagName).toBe('BUTTON');
    expect(toggle.getAttribute('type')).toBe('button');
    expect(Array.from(toggle.classList)).not.toContain('truncate');

    toggle.focus();
    expect(document.activeElement).toBe(toggle);

    for (const nameSpan of Array.from(card.querySelectorAll('span.truncate'))) {
      expect(nameSpan.closest('button')).toBeNull();
    }
  });

  it('STAT-20: describes each toggle by its card and rank value (D-01, D-03) while its name stays the visible +N more / Show less', () => {
    const names = ['Ada', 'Ben', 'Cleo', 'Dev', 'Esme', 'Finn', 'Gia'];
    const data: AggregateStat[] = names.map((name, i) =>
      makeStat({ playerId: i + 1, playerName: name, goals: 5, assists: i < 5 ? 3 : 0 })
    );
    render(<TopPerformersTable data={data} />);
    const scorerCard = cardFor('Top Scorers');
    const assisterCard = cardFor('Top Assisters');

    const scorerToggle = within(scorerCard).getByRole('button', {
      name: '+4 more',
      description: 'top scorers tied at 5 goals',
    });
    expect(scorerToggle.textContent).toBe('+4 more');
    expect(scorerToggle.getAttribute('aria-expanded')).toBe('false');

    const assisterToggle = within(assisterCard).getByRole('button', {
      name: '+2 more',
      description: 'top assisters tied at 3 assists',
    });
    expect(assisterToggle.textContent).toBe('+2 more');
    expect(assisterToggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(scorerToggle);
    const collapseToggle = within(scorerCard).getByRole('button', {
      name: 'Show less',
      description: 'top scorers tied at 5 goals',
    });
    expect(collapseToggle.textContent).toBe('Show less');
    expect(collapseToggle.getAttribute('aria-expanded')).toBe('true');
  });

  // STAT-29 / G-143-2: Voice Control in Chrome matches a spoken "click ..." against the whole
  // accessible name, so the name carries the visible text only and the context is the description.
  it.each(['stats', 'section'] as const)(
    "STAT-29 / G-143-2: the toggle's accessible name is exactly its visible text and its description carries the card and rank context (%s variant)",
    variant => {
      const names = ['Ada', 'Ben', 'Cleo', 'Dev', 'Esme', 'Finn', 'Gia'];
      const data: AggregateStat[] = names.map((name, i) =>
        makeStat({ playerId: i + 1, playerName: name, goals: 5, assists: i < 5 ? 3 : 0 })
      );
      render(<TopPerformersTable data={data} variant={variant} />);
      const scorerCard = cardFor('Top Scorers');
      const assisterCard = cardFor('Top Assisters');

      const scorerToggle = within(scorerCard).getByRole('button', {
        name: '+4 more',
        description: 'top scorers tied at 5 goals',
      });
      expect(scorerToggle.textContent).toBe('+4 more');
      const assisterToggle = within(assisterCard).getByRole('button', {
        name: '+2 more',
        description: 'top assisters tied at 3 assists',
      });
      expect(assisterToggle.textContent).toBe('+2 more');

      // The description element: it exists, carries the hidden attribute (so it takes no grid
      // cell and a screen reader's browse mode does not read it twice) and sits outside the
      // button, so it never joins the name.
      const describedById = (toggle: HTMLElement) => {
        const id = toggle.getAttribute('aria-describedby') ?? '';
        const el = document.getElementById(id);
        expect(id).not.toBe('');
        expect(el).not.toBeNull();
        expect(el?.hasAttribute('hidden')).toBe(true);
        expect(toggle.contains(el)).toBe(false);
        return id;
      };
      const scorerId = describedById(scorerToggle);
      expect(describedById(assisterToggle)).not.toBe(scorerId);

      // Every collapsed toggle on the grid: the name is exactly the visible text, compared
      // case-sensitively, with nothing after it.
      const toggles = screen.getAllByRole('button');
      expect(toggles).toHaveLength(2);
      for (const toggle of toggles) {
        const visible = toggle.textContent ?? '';
        expect(visible).toMatch(/^\+\d+ more$/);
        expect(screen.getAllByRole('button', { name: visible })).toContain(toggle);
      }

      // Idempotency: expand, the name is "Show less" and the description and id are unchanged;
      // collapse restores the name.
      fireEvent.click(scorerToggle);
      const expanded = within(scorerCard).getByRole('button', {
        name: 'Show less',
        description: 'top scorers tied at 5 goals',
      });
      expect(expanded.textContent).toBe('Show less');
      expect(expanded.getAttribute('aria-expanded')).toBe('true');
      expect(expanded.getAttribute('aria-describedby')).toBe(scorerId);
      expect(screen.getAllByRole('button', { name: 'Show less' })).toContain(expanded);

      fireEvent.click(expanded);
      const collapsed = within(scorerCard).getByRole('button', {
        name: '+4 more',
        description: 'top scorers tied at 5 goals',
      });
      expect(collapsed.getAttribute('aria-expanded')).toBe('false');
      expect(collapsed.getAttribute('aria-describedby')).toBe(scorerId);
    }
  );

  // A11Y-02 / R-143-01: jsdom has no layout, so this pins the class list that sets the 24px tap
  // box (py-1 -my-1 on the 16px text-xs line) together with the unchanged name and description.
  // The 24px itself is measured in Chrome (149-BROWSER-CHECK.md).
  it.each(['stats', 'section'] as const)(
    "A11Y-02 / R-143-01: the toggle's 24px tap box comes from py-1 -my-1 alone, with its name and description unchanged (%s variant)",
    variant => {
      const expectedClass =
        'col-start-3 justify-self-start py-1 -my-1 text-xs text-muted-foreground hover:text-foreground';
      const data: AggregateStat[] = ['Ada', 'Ben', 'Cleo', 'Dev', 'Esme'].map((name, i) =>
        makeStat({ playerId: i + 1, playerName: name, goals: 5, assists: 3 })
      );
      render(<TopPerformersTable data={data} variant={variant} />);

      const scorerToggle = within(cardFor('Top Scorers')).getByRole('button', {
        name: '+2 more',
        description: 'top scorers tied at 5 goals',
      });
      const assisterToggle = within(cardFor('Top Assisters')).getByRole('button', {
        name: '+2 more',
        description: 'top assisters tied at 3 assists',
      });
      expect(scorerToggle.className).toBe(expectedClass);
      expect(assisterToggle.className).toBe(expectedClass);

      fireEvent.click(scorerToggle);
      const expanded = within(cardFor('Top Scorers')).getByRole('button', {
        name: 'Show less',
        description: 'top scorers tied at 5 goals',
      });
      expect(expanded.getAttribute('aria-expanded')).toBe('true');
      expect(expanded.className).toBe(expectedClass);
    }
  );

  // Zero-one-many: pluralisation is unchanged, now in the description.
  it('G-143-2: the description pluralises noun and unit on their own counts (N = 1, value 1; N = 1, value 3)', () => {
    const data: AggregateStat[] = [
      ...['A', 'B', 'C', 'D'].map((name, i) =>
        makeStat({ playerId: i + 1, playerName: name, goals: 1, assists: 3 })
      ),
    ];
    render(<TopPerformersTable data={data} />);
    expect(
      within(cardFor('Top Scorers')).getByRole('button', { name: '+1 more', description: 'top scorer tied at 1 goal' })
    ).toBeDefined();
    expect(
      within(cardFor('Top Assisters')).getByRole('button', { name: '+1 more', description: 'top assister tied at 3 assists' })
    ).toBeDefined();
  });

  // STAT-23 regression (Phase 137): the assister card ranks five places on its own, and a tie
  // below 3rd gets the same "+N more" toggle and in-place expansion as a tie at 1st-3rd. The
  // scorer card in the same render has only two distinct totals, so it shows two places.
  it('STAT-23: Top Assisters ranks five places independently, and a four-way tie at 4th shows +1 more and expands in place', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Ava', goals: 2, assists: 7 }),
      makeStat({ playerId: 2, playerName: 'Ben', goals: 1, assists: 4 }),
      makeStat({ playerId: 3, playerName: 'Cy', goals: 0, assists: 4 }),
      makeStat({ playerId: 4, playerName: 'Dot', goals: 0, assists: 3 }),
      makeStat({ playerId: 5, playerName: 'Eli', goals: 0, assists: 2 }),
      makeStat({ playerId: 6, playerName: 'Fay', goals: 0, assists: 2 }),
      makeStat({ playerId: 7, playerName: 'Gil', goals: 0, assists: 2 }),
      makeStat({ playerId: 8, playerName: 'Hal', goals: 0, assists: 2 }),
      makeStat({ playerId: 9, playerName: 'Ivo', goals: 0, assists: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    const namesIn = (group: HTMLElement) =>
      Array.from(group.querySelectorAll('span.truncate')).map(el => el.textContent);

    const assisterCard = cardFor('Top Assisters');
    const groups = rankGroupsIn(assisterCard);
    expect(groups).toHaveLength(5);
    expect(groups.map(g => g.firstElementChild?.textContent)).toEqual(['1st', '2nd', '3rd', '4th', '5th']);
    expect(within(assisterCard).queryByText('6th')).toBeNull();
    expect(namesIn(groups[3])).toEqual(['Eli', 'Fay', 'Gil']);
    expect(within(assisterCard).queryByText('Hal')).toBeNull();
    expect(within(assisterCard).getAllByRole('button')).toHaveLength(1);

    const toggle = within(groups[3]).getByRole('button', { name: '+1 more', description: 'top assister tied at 2 assists' });
    expect(toggle.textContent).toBe('+1 more');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(toggle);
    const collapse = within(assisterCard).getByRole('button', { name: 'Show less', description: 'top assisters tied at 2 assists' });
    expect(collapse.getAttribute('aria-expanded')).toBe('true');
    const expandedGroups = rankGroupsIn(assisterCard);
    expect(namesIn(expandedGroups[3])).toEqual(['Eli', 'Fay', 'Gil', 'Hal']);
    expect(namesIn(expandedGroups[4])).toEqual(['Ivo']);

    const scorerCard = cardFor('Top Scorers');
    const scorerGroups = rankGroupsIn(scorerCard);
    expect(scorerGroups).toHaveLength(2);
    expect(scorerGroups.map(g => g.firstElementChild?.textContent)).toEqual(['1st', '2nd']);
    expect(within(scorerCard).queryByText('3rd')).toBeNull();
    expect(within(scorerCard).queryByRole('button')).toBeNull();
  });
});

describe('TopPerformersTable variant="section" (Phase 142)', () => {
  it('D-03/D-06: the section variant renders the page heading and the empty box for []', () => {
    render(<TopPerformersTable data={[]} variant="section" />);

    const heading = screen.getByRole('heading', { name: 'Top Performers' });
    expect(heading.className).toBe('text-lg font-semibold');
    expect(screen.getByText(TOP_PERFORMERS_EMPTY_COPY)).toBeTruthy();
    // 142 UI-REVIEW: the empty box is inert, so it carries no hover shadow.
    const emptyBox = screen.getByText(TOP_PERFORMERS_EMPTY_COPY).parentElement!;
    expect(emptyBox.className).not.toContain('hover:shadow-sm');
  });

  it('D-03: the section variant shows the empty box for narrow rows that are all zero', () => {
    const rows: TopPerformerRow[] = [
      { playerId: 1, playerName: 'Abe', goals: 0, assists: 0 },
      { playerId: 2, playerName: 'Bea', goals: 0, assists: 0 },
    ];
    render(<TopPerformersTable data={rows} variant="section" />);

    expect(screen.getByText(TOP_PERFORMERS_EMPTY_COPY)).toBeTruthy();
    expect(screen.queryByText('Top Scorers')).toBeNull();
    expect(screen.queryByText('Top Assisters')).toBeNull();
  });

  it('D-06: the section variant root is space-y-3 with the heading as its direct child and no mt-6', () => {
    const { container } = render(
      <TopPerformersTable data={[makeStat({ playerId: 1, playerName: 'Abe', goals: 2 })]} variant="section" />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toBe('space-y-3');
    expect(screen.getByRole('heading', { name: 'Top Performers' }).parentElement).toBe(root);
    expect(container.querySelector('.mt-6')).toBeNull();
  });

  it('TOUR-07: the section variant ranks narrow rows like /stats', () => {
    const rows: TopPerformerRow[] = [
      { playerId: 1, playerName: 'Abe', goals: 3, assists: 0 },
      { playerId: 2, playerName: 'Bea', goals: 3, assists: 1 },
      { playerId: 3, playerName: 'Cleo', goals: 1, assists: 0 },
      { playerId: 4, playerName: 'Dov', goals: 0, assists: 0 },
    ];
    render(<TopPerformersTable data={rows} variant="section" />);

    const scorers = screen.getByText('Top Scorers');
    const assisters = screen.getByText('Top Assisters');
    expect(scorers.compareDocumentPosition(assisters) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const groups = rankGroupsIn(cardFor('Top Scorers'));
    expect(groups).toHaveLength(2);
    expect(groups.map(g => g.firstElementChild?.textContent)).toEqual(['1st', '2nd']);
    expect(within(groups[0]).getByText('Abe')).toBeTruthy();
    expect(within(groups[0]).getByText('Bea')).toBeTruthy();
    expect(within(groups[1]).getByText('Cleo')).toBeTruthy();
    expect(screen.queryByText('Dov')).toBeNull();
  });

  it('D-04/D-06: the default variant keeps the /stats DOM', () => {
    const { container } = render(
      <TopPerformersTable data={[makeStat({ playerId: 1, playerName: 'Abe', goals: 2 })]} />,
    );

    const heading = screen.getByRole('heading', { name: 'Top Performers' });
    expect((container.firstElementChild as HTMLElement).className).toBe('mt-6');
    expect((heading.parentElement as HTMLElement).className).toBe('mb-3');
    expect(heading.className).toBe('text-sm font-bold text-muted-foreground uppercase tracking-wide');
  });
});
