import { afterEach, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PlayerPitchView } from './PlayerPitchView';
import { phonePitchSizing } from '@/features/stats/PositionBreakdownTable';
import type { FilteredStatsState } from './usePlayerStatsFilter';
import type { PositionMinute } from '@/api/playerView';

// jsdom does not implement matchMedia — stub it per test to report phone-matching or not,
// and always restore afterward. Copied from PositionBreakdownTable.test.tsx (109 D-09).
function mockMatchMedia(matches: boolean) {
  const mql = {
    matches,
    media: '(max-width: 639.98px)',
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;
  window.matchMedia = vi.fn().mockReturnValue(mql) as unknown as typeof window.matchMedia;
  return mql;
}

afterEach(() => {
  // @ts-expect-error jsdom does not implement matchMedia by default — restore that absence.
  delete window.matchMedia;
});

function makeReady(positionMinutes: PositionMinute[], refreshing = false): FilteredStatsState {
  return {
    kind: 'ready',
    refreshing,
    stats: {
      player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: [] },
      appearances: 10,
      goals: 5,
      assists: 3,
      minutesPlayed: 100,
      positionBreakdown: positionMinutes,
    },
  };
}

describe('PlayerPitchView (Phase 109)', () => {
  it('C1: ready shows the summary and dot titles, drops the player-name line, and the ready wrapper carries the 357px classes (D-06, D-07)', () => {
    const { container } = render(
      <PlayerPitchView
        state={makeReady([
          { position: 'CM', minutes: 60 },
          { position: 'ST', minutes: 40 },
        ])}
      />,
    );

    expect(screen.getByText('CM · 60%')).toBeDefined();
    expect(screen.getByTitle('CM: 60 min (60%)')).toBeDefined();
    expect(screen.getByTitle('ST: 40 min (40%)')).toBeDefined();
    expect(screen.queryByText('Test Player')).toBeNull();

    const wrapper = container.firstChild as HTMLElement;
    expect(Array.from(wrapper.classList)).toEqual(
      expect.arrayContaining(['w-full', 'max-w-[357px]', 'mx-auto']),
    );
  });

  it("C2: the %/% + min switch updates the summary and dot value, and aria-pressed reflects the active mode (D-08)", () => {
    render(
      <PlayerPitchView
        state={makeReady([
          { position: 'CM', minutes: 60 },
          { position: 'ST', minutes: 40 },
        ])}
      />,
    );

    fireEvent.click(screen.getByText('% + min'));

    expect(screen.getByText('CM · 60% · 60′ / 100′')).toBeDefined();
    expect(screen.getByText('60′')).toBeDefined();
    expect(screen.getByText('% + min').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('%').getAttribute('aria-pressed')).toBe('false');
  });

  it('C3: an empty positionBreakdown shows the no-minutes message instead of the pitch, with no switch (D-10, SC-4)', () => {
    const { container } = render(<PlayerPitchView state={makeReady([])} />);

    expect(screen.getByText('No position minutes for this selection.')).toBeDefined();
    expect(container.querySelector('[class*="aspect-"]')).toBeNull();
    expect(container.querySelector('[title*=" min ("]')).toBeNull();
    expect(screen.queryByText('% + min')).toBeNull();
  });

  it('C4: entries summing to zero minutes are treated as no minutes, not a dot-less pitch (D-10)', () => {
    const { container } = render(<PlayerPitchView state={makeReady([{ position: 'CM', minutes: 0 }])} />);

    expect(screen.getByText('No position minutes for this selection.')).toBeDefined();
    expect(container.querySelector('[class*="aspect-"]')).toBeNull();
  });

  it('C5: an empty-selection state shows the tab-specific prompt, distinct from the no-minutes message (D-11)', () => {
    const { rerender } = render(
      <PlayerPitchView state={{ kind: 'empty-selection', tab: 'by-tournament' }} />,
    );
    expect(screen.getByText('Select a tournament to see positions.')).toBeDefined();
    expect(screen.queryByText('No position minutes for this selection.')).toBeNull();

    rerender(<PlayerPitchView state={{ kind: 'empty-selection', tab: 'by-season' }} />);
    expect(screen.getByText('Select a season to see positions.')).toBeDefined();
  });

  it('C6: refreshing dims the pitch card in place, without an intervening spinner (D-12)', () => {
    const { rerender } = render(
      <PlayerPitchView state={makeReady([{ position: 'CM', minutes: 60 }], true)} />,
    );
    const dimmedDot = screen.getByTitle('CM: 60 min (100%)');
    expect(dimmedDot.closest('.opacity-50')).not.toBeNull();
    expect(screen.queryByText('Loading…')).toBeNull();

    rerender(<PlayerPitchView state={makeReady([{ position: 'CM', minutes: 60 }], false)} />);
    const settledDot = screen.getByTitle('CM: 60 min (100%)');
    expect(settledDot.closest('.opacity-50')).toBeNull();
  });

  it('C7: loading and error states show their own messages, never a pitch box', () => {
    const { rerender, container } = render(<PlayerPitchView state={{ kind: 'loading' }} />);
    expect(screen.getByText('Loading…')).toBeDefined();
    expect(container.querySelector('[class*="aspect-"]')).toBeNull();

    rerender(<PlayerPitchView state={{ kind: 'error' }} />);
    expect(screen.getByText('Could not load stats for this selection.')).toBeDefined();
    expect(container.querySelector('[class*="aspect-"]')).toBeNull();
  });

  it('C8: a tie renders two equal-width dots naming the first in response order; a single position renders one dot at 100% (VIEW-12 ordering edge)', () => {
    const { rerender } = render(
      <PlayerPitchView
        state={makeReady([
          { position: 'CM', minutes: 45 },
          { position: 'ST', minutes: 45 },
        ])}
      />,
    );
    expect(screen.getByText('CM · 50%')).toBeDefined();
    const cmDot = screen.getByTitle('CM: 45 min (50%)');
    const stDot = screen.getByTitle('ST: 45 min (50%)');
    expect(cmDot.style.width).toBe(stDot.style.width);

    rerender(<PlayerPitchView state={makeReady([{ position: 'ST', minutes: 90 }])} />);
    expect(screen.getByText('ST · 100%')).toBeDefined();
    expect(screen.getAllByTitle(/ min \(/)).toHaveLength(1);
  });

  it('C9: under the phone-viewport query, a dot width is expressed in cqw, proving the /stats phone sizing is reused (D-09)', () => {
    mockMatchMedia(true);
    render(<PlayerPitchView state={makeReady([{ position: 'CM', minutes: 60 }])} />);
    const dot = screen.getByTitle('CM: 60 min (100%)');
    expect(dot.style.width.endsWith('cqw')).toBe(true);
  });

  it('C10: VIEW-17 — at a desktop viewport the player-page pitch still takes the whole phone sizing branch: cqw dot, label and value, and the phone print threshold (110 D-06, D-07)', () => {
    // matchMedia stays absent (the file's afterEach already deletes it), so useIsPhoneViewport
    // reports not-phone — the desktop default. If the pitch still renders the phone branch here,
    // it is because PositionPitchCard has one card-relative sizing at every viewport (110
    // G-110-4), not because of viewport detection.
    render(
      <PlayerPitchView
        state={makeReady([
          { position: 'CM', minutes: 50 },
          { position: 'ST', minutes: 25 },
          { position: 'GK', minutes: 25 },
        ])}
      />,
    );

    const cmDot = screen.getByTitle('CM: 50 min (50%)');
    const expectedDotWidth = `${phonePitchSizing(1).dotCqw}cqw`;
    expect(cmDot.style.width).toBe(expectedDotWidth);
    expect(cmDot.style.height).toBe(cmDot.style.width);

    // Encoding edge: cqw must resolve against the pitch box, not the viewport.
    expect(cmDot.parentElement?.className).toContain('[container-type:inline-size]');

    expect(screen.getByText('CM').style.fontSize.endsWith('cqw')).toBe(true);
    expect(screen.getByText('50%').style.fontSize.endsWith('cqw')).toBe(true);

    // Print-threshold discriminator (D-07): ST and GK sit at share 25/50 = 0.5. The desktop
    // formula prints them at exactly 34px (21 + 0.5*26 = 34, which meets its own >= 34 threshold),
    // but the phone threshold does not (17 + 0.5*10 = 22, below the 22.1 cutoff) — so their
    // absence here proves the phone print threshold drove showValue, not the desktop one.
    expect(screen.queryAllByText('25%')).toHaveLength(0);
  });

  it('C11: VIEW-17 adjacency edge — the player-page pitch renders identical dot and label styles on both sides of the 640px phone query (110 D-06)', () => {
    function captureDots() {
      return screen.getAllByTitle(/ min \(/).map(dot => [
        dot.title,
        dot.style.width,
        dot.style.height,
        ...Array.from(dot.children).map(
          child => `${(child as HTMLElement).style.fontSize} ${child.textContent}`,
        ),
      ]);
    }
    const fixture = makeReady([
      { position: 'CM', minutes: 50 },
      { position: 'ST', minutes: 25 },
      { position: 'GK', minutes: 25 },
    ]);

    mockMatchMedia(true);
    const { unmount } = render(<PlayerPitchView state={fixture} />);
    const phoneCapture = captureDots();
    unmount();

    mockMatchMedia(false);
    render(<PlayerPitchView state={fixture} />);
    const desktopCapture = captureDots();

    expect(desktopCapture).toEqual(phoneCapture);
    // Also assert the captures cannot pass by both sides being px.
    const cmCapture = phoneCapture.find(row => (row[0] as string).startsWith('CM'));
    expect(cmCapture?.[1]).toContain('cqw');
  });
});
