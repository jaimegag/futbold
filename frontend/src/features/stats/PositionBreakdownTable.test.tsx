import { afterEach, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PositionBreakdownTable, phonePitchSizing, PHONE_PITCH_SIZING } from './PositionBreakdownTable';
import type { PlayerPositionBreakdown } from '@/types/stats';

// jsdom does not implement matchMedia — stub it per test to state a viewport and prove the
// component's cqw sizing makes no difference either way (VIEW-18, 110 G-110-4). The component
// itself no longer reads matchMedia; these stubs only let a test assert that fact.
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

function makeBreakdown(
  playerId: number,
  playerName: string,
  positionMinutes: Record<string, number>,
): PlayerPositionBreakdown {
  return {
    playerId,
    playerName,
    positionMinutes: Object.entries(positionMinutes).map(([position, minutes]) => ({
      position,
      minutes,
    })),
  };
}

describe('PositionBreakdownTable', () => {
  // Test A: zero-cell copy is unchanged by the [^stat11] amendment — 0% on a blank background,
  // in both value modes.
  it('renders the literal 0% with no background for a zero cell in both value modes', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'Alice', { ST: 60, CAM: 0 }),
    ];
    render(<PositionBreakdownTable data={data} />);

    const zeroCell = screen.getAllByText('0%')[0];
    expect(zeroCell.style.backgroundColor).toBe('');

    fireEvent.click(screen.getByText('% + min'));
    const zeroCellAfterToggle = screen.getAllByText('0%')[0];
    expect(zeroCellAfterToggle.textContent).toBe('0%');
    expect(zeroCellAfterToggle.style.backgroundColor).toBe('');
  });

  // Test B (the [^stat11] amendment's own discriminator): the per-row denominator, not a fixed
  // 100, decides the colour. A single-position player at 100% and a two-position player whose
  // top share is 50% both hit their OWN row maximum, so both render at the same alpha. Under a
  // fixed-100 denominator the second player would render at 0.4, not 0.7 — this test goes red
  // exactly if someone "fixes" the per-row scale back to a global one.
  it('renders the same background alpha for two players with different top shares, proving the per-row (not fixed-100) denominator', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'SinglePosition', { ST: 90 }),
      makeBreakdown(2, 'SplitPosition', { ST: 45, CAM: 45 }),
    ];
    render(<PositionBreakdownTable data={data} />);

    const rows = screen.getAllByRole('row').slice(1); // drop header row
    const singleRow = rows.find(r => r.textContent?.includes('SinglePosition'))!;
    const splitRow = rows.find(r => r.textContent?.includes('SplitPosition'))!;

    const singleMaxCell = Array.from(singleRow.querySelectorAll('td')).find(
      td => td.textContent === '100%',
    )!;
    const splitMaxCell = Array.from(splitRow.querySelectorAll('td')).find(
      td => td.textContent === '50%',
    )!;

    expect(singleMaxCell.style.backgroundColor).toBe('rgba(239, 68, 68, 0.7)');
    expect(splitMaxCell.style.backgroundColor).toBe('rgba(239, 68, 68, 0.7)');
  });

  // Test C (D-12): the pitch card's player-name element is a block DIV, never a flex container
  // and never a button — negative structural assertions first, class presence last.
  it('renders the pitch card player-name element as a non-flex, non-button DIV (D-12)', () => {
    const longName = 'UltraUltraUltraUltraUltraUltra12'; // 32 characters
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, longName, { ST: 90 }),
    ];
    render(<PositionBreakdownTable data={data} />);

    fireEvent.click(screen.getByText('Pitch'));
    const nameEl = screen.getByText(longName);

    // Identity first — this is the assertion D-12 exists for.
    expect(nameEl.tagName).toBe('DIV');
    expect(nameEl.tagName).not.toBe('BUTTON');
    expect(nameEl.closest('button')).toBeNull();
    expect(nameEl.getAttribute('data-slot')).not.toBe('badge');
    expect(Array.from(nameEl.classList)).not.toContain('flex');

    // Only then, class presence — as confirmation, never as the sole assertion.
    expect(nameEl.classList.contains('truncate')).toBe(true);
    expect(nameEl.classList.contains('block')).toBe(true);
  });

  // Test D: a position code absent from the PITCH coordinate map still renders as a matrix
  // column, and switching to Pitch neither throws nor emits NaN into the document (T-90-06/07).
  it('renders an unmapped position code as a matrix column and degrades safely in the pitch view', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'UnmappedPlayer', { UNMAPPED_CODE: 30, ST: 60 }),
    ];
    render(<PositionBreakdownTable data={data} />);

    expect(screen.getByText('UNMAPPED_CODE')).toBeDefined();

    expect(() => fireEvent.click(screen.getByText('Pitch'))).not.toThrow();
    expect(document.body.innerHTML).not.toContain('NaN');
  });

  // Test E (D-13): the matrix column order is static and independent of minutes magnitude.
  // Covers all four required behaviours in one test, asserting the exact expected header array
  // rather than individual memberships, as the plan specifies.
  it('renders matrix columns in a static defense-to-offense order, independent of minutes magnitude (D-13)', () => {
    const headerCellsFor = (data: PlayerPositionBreakdown[]) => {
      const { unmount } = render(<PositionBreakdownTable data={data} />);
      const headerRow = screen.getAllByRole('row')[0];
      const cells = Array.from(headerRow.querySelectorAll('th')).map(th => th.textContent);
      unmount();
      return cells;
    };

    // Behaviour 1 (D-99-07 flip pair): CDM must render before LM under the canonical order
    // (old order: LM 6, CDM 7 — CDM ranked LATER; canonical order: CDM ranks BEFORE LM). The
    // fixture gives the LATER-ranked code (LM) the LARGER minutes value, so a regression to any
    // minutes-derived ordering would put LM first and this test would go red rather than passing
    // coincidentally.
    expect(headerCellsFor([makeBreakdown(1, 'Inverted', { LM: 90, CDM: 5, GK: 1 })])).toEqual([
      'Player', 'GK', 'CDM', 'LM',
    ]);

    // Behaviour 2 (D-99-07 flip pair): RM must render before LCM under the canonical order (old
    // order: LCM 9 … RM 12 — RM ranked LATER; canonical order: RM ranks BEFORE LCM). LCM (the
    // later-ranked code) carries the larger minutes value, preserving the same discriminating
    // property as Behaviour 1.
    expect(headerCellsFor([makeBreakdown(2, 'MidHeavy', { LCM: 80, RM: 10 })])).toEqual([
      'Player', 'RM', 'LCM',
    ]);

    // Behaviour 3: an unmapped code still renders, and renders after every vocabulary column
    // (T-90-21) — even when it carries MORE minutes than every mapped code, proving the fallback
    // rank (99) wins regardless of minutes magnitude, not merely because it happens to trail.
    expect(
      headerCellsFor([makeBreakdown(3, 'Mixed', { UNMAPPED_CODE: 95, RW: 80, GK: 10 })]),
    ).toEqual(['Player', 'GK', 'RW', 'UNMAPPED_CODE']);

    // Behaviour 4 (D-116-11 flip pair, same discipline as D-99-07): ST must render before RW now
    // that the forward line is banded. In the D-99 order RW ranked before ST; in the D-116-11
    // order ST ranks before RW. RW (the later-ranked code) carries the larger minutes value, so a
    // regression to any minutes-derived ordering would put RW first and this goes red.
    expect(headerCellsFor([makeBreakdown(4, 'ThreePos', { RW: 90, ST: 10, GK: 1 })])).toEqual([
      'Player', 'GK', 'ST', 'RW',
    ]);
  });

  // Test F (G-90-3b): pitch dots are coloured by position group, through the imported
  // POSITION_GROUP map — not a second copy of the mapping. Also pins that the matrix ramp
  // (already asserted in Test B) is untouched and distinct from the bubble fills.
  it('colours pitch dots by position group, distinct from the matrix heat ramp (G-90-3b)', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'GroupPlayer', { CB: 40, CM: 30, ST: 30 }),
    ];
    render(<PositionBreakdownTable data={data} />);
    fireEvent.click(screen.getByText('Pitch'));

    const cbDot = screen.getByText('CB').closest('div');
    const cmDot = screen.getByText('CM').closest('div');
    const stDot = screen.getByText('ST').closest('div');

    // jsdom's CSSOM normalizes an alpha of 1 to the shorter `rgb(...)` form (dropping the alpha
    // channel entirely), so assert on the RGB triple substring rather than a literal `rgba(`
    // prefix — the source still always writes `rgba(...)`, only jsdom's own serialization varies.
    expect(cbDot?.style.backgroundColor).toContain('37, 99, 235');
    expect(cmDot?.style.backgroundColor).toContain('22, 163, 74');
    expect(stDot?.style.backgroundColor).toContain('220, 38, 38');

    // The defender dot must not carry the matrix's own red ramp triple.
    expect(cbDot?.style.backgroundColor).not.toContain('239, 68, 68');
  });

  // Test F3 (D-116-09): LW and RW are forwards, so their pitch dots take the forward (red) group
  // fill, never the midfield green. Goes through the imported POSITION_GROUP map, so this fails if
  // the winger codes slip back to 'mid'. jsdom drops the alpha, so assert the RGB triple substring.
  it('fills LW and RW pitch dots with the forward group colour, not midfield (D-116-09)', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'Wingers', { LW: 50, RW: 50 }),
    ];
    render(<PositionBreakdownTable data={data} />);
    fireEvent.click(screen.getByText('Pitch'));

    const lwDot = screen.getByText('LW').closest('div');
    const rwDot = screen.getByText('RW').closest('div');

    expect(lwDot?.style.backgroundColor).toContain('220, 38, 38');
    expect(rwDot?.style.backgroundColor).toContain('220, 38, 38');
    expect(lwDot?.style.backgroundColor).not.toContain('22, 163, 74');
    expect(rwDot?.style.backgroundColor).not.toContain('22, 163, 74');
  });

  // Test F2 (D-15 / G-90-3e): the dot fill alpha is STATIC — size alone encodes the percentage.
  // The retired ramp (`alpha = 0.34 + (pct/rowMax) * 0.66`) drove the label below WCAG AA small
  // text on the largest def and fwd dots (3.56 and 3.81 against a 4.5 bar). Asserted as an
  // EQUALITY between two same-group dots at very different shares: a surviving ramp gives CB
  // (row max, alpha 1.0) and LCB (a quarter of it, ~0.5) visibly different fills, so this goes
  // red on reintroduction. A single-dot colour assertion could not catch it — Test F above
  // passes either way, which is exactly why this is a separate test.
  it('fills two same-group dots at different percentages with an identical static colour (D-15)', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'RampCheck', { CB: 60, LCB: 15 }),
    ];
    render(<PositionBreakdownTable data={data} />);
    fireEvent.click(screen.getByText('Pitch'));

    const big = screen.getByText('CB').closest('div');
    const small = screen.getByText('LCB').closest('div');

    // Both are `def`, so identical fill — including the alpha channel.
    expect(big?.style.backgroundColor).toBe(small?.style.backgroundColor);
    // And it is the group blue at the static alpha, not a full-strength or ramped one.
    expect(big?.style.backgroundColor).toContain('37, 99, 235');
    expect(big?.style.backgroundColor).toContain('0.55');

    // Size still encodes the percentage — the bigger share must render the bigger dot, so this
    // test can never pass by the component having dropped the encoding altogether.
    expect(parseFloat(big!.style.width)).toBeGreaterThan(parseFloat(small!.style.width));
  });

  // Test G (G-90-3c): the % + min minutes line inherits the cell's colour — no muted-foreground
  // class. jsdom cannot resolve computed colour, so this is a structural proxy only; the real
  // evidence is the phone-width human check in plan 90-07.
  it('renders the % + min minutes element with no muted-foreground class (G-90-3c, structural proxy only)', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'MinutesPlayer', { ST: 90 }),
    ];
    render(<PositionBreakdownTable data={data} />);
    fireEvent.click(screen.getByText('% + min'));

    const minutesEl = screen.getByText('90′');
    expect(Array.from(minutesEl.classList)).not.toContain('text-muted-foreground');
  });

  describe('phone pitch dot sizing (STAT-17)', () => {
    afterEach(() => {
      // @ts-expect-error jsdom does not implement matchMedia by default — restore that absence.
      delete window.matchMedia;
    });

    it('renders the /stats pitch dot width in cqw units whether or not the 640px phone query matches, with no desktop px branch (VIEW-18, 110 G-110-4)', () => {
      mockMatchMedia(true);
      const phoneData: PlayerPositionBreakdown[] = [makeBreakdown(1, 'PhonePlayer', { ST: 90 })];
      const { unmount } = render(<PositionBreakdownTable data={phoneData} />);
      fireEvent.click(screen.getByText('Pitch'));
      const phoneDot = screen.getByText('ST').closest('div');
      expect(phoneDot?.style.width).toContain('cqw');
      expect(phoneDot?.style.width).not.toContain('px');
      const phoneWidth = phoneDot?.style.width;
      unmount();

      mockMatchMedia(false);
      const desktopData: PlayerPositionBreakdown[] = [makeBreakdown(2, 'DesktopPlayer', { ST: 90 })];
      render(<PositionBreakdownTable data={desktopData} />);
      fireEvent.click(screen.getByText('Pitch'));
      const desktopDot = screen.getByText('ST').closest('div');
      expect(desktopDot?.style.width).toContain('cqw');
      expect(desktopDot?.style.width).not.toContain('px');
      expect(desktopDot?.style.width).toBe(phoneWidth);
    });

    it('keeps every dot labelled on the phone branch, using cqw-based label sizing, including the smallest reachable percentage', () => {
      // Every dot already keeps its position-code span pre-phase (D-98-07 preserves an existing
      // behavior) — the label PRESENCE alone would pass under any sizing, so this asserts the
      // label's font-size unit too: cqw is the only sizing since VIEW-18. The component no longer
      // reads matchMedia; the mock is kept as inert setup, guarding a reintroduced viewport gate.
      mockMatchMedia(true);
      const data: PlayerPositionBreakdown[] = [makeBreakdown(1, 'SubPlayer', { ST: 95, CAM: 5 })];
      render(<PositionBreakdownTable data={data} />);
      fireEvent.click(screen.getByText('Pitch'));
      const stLabel = screen.getByText('ST');
      const camLabel = screen.getByText('CAM'); // the smallest-percentage dot on this card
      expect(stLabel.style.fontSize).toContain('cqw');
      expect(camLabel.style.fontSize).toContain('cqw');
    });

    it('shows the phone value label (rendered in cqw units) for a top dot and hides it for a far-below-threshold dot', () => {
      // The removed desktop px threshold (size >= 34px) produced the same show/hide pattern for
      // this data, so a presence-only assertion could not tell the two sizings apart. Asserting
      // the shown label's font-size unit pins the cqw sizing (the only one since VIEW-18), while
      // the CAM absence still proves the threshold itself is numeric rather than a unit-suffixed
      // string comparison (which would always read false). The matchMedia mock is inert setup,
      // kept as a guard against a reintroduced viewport gate.
      mockMatchMedia(true);
      const data: PlayerPositionBreakdown[] = [makeBreakdown(1, 'ThresholdPlayer', { ST: 90, CAM: 10 })];
      render(<PositionBreakdownTable data={data} />);
      fireEvent.click(screen.getByText('Pitch'));
      // ST is the row max (denom): dotSizeCqw = 17 + (90/90)*10 = 27 >= 22.1 -> value label shown.
      const valueLabel = screen.getByText('90%');
      expect(valueLabel.style.fontSize).toContain('cqw');
      // CAM's pct/denom ratio is 10/90 ≈ 0.111: dotSizeCqw ≈ 18.11 < 22.1 -> no value label.
      expect(screen.queryByText('10%')).toBeNull();
    });

    it('B-VIEW18: /stats at a desktop viewport takes the card-relative cqw sizing — cqw dot, label and value, and the cqw print threshold (VIEW-18, 110 G-110-4, D-07)', () => {
      // matchMedia stays absent (the describe's own afterEach deletes it) — the desktop default.
      const data: PlayerPositionBreakdown[] = [
        makeBreakdown(1, 'DefaultPlayer', { CM: 50, ST: 25, GK: 25 }),
      ];
      render(<PositionBreakdownTable data={data} />);
      fireEvent.click(screen.getByText('Pitch'));

      const cmDot = screen.getByTitle('CM: 50 min (50%)');
      const expectedDotWidth = `${phonePitchSizing(1).dotCqw}cqw`;
      expect(cmDot.style.width).toBe(expectedDotWidth);
      expect(cmDot.style.height).toBe(cmDot.style.width);
      expect(cmDot.parentElement?.className).toContain('[container-type:inline-size]');

      expect(screen.getByText('CM').style.fontSize).toContain('cqw');
      expect(screen.getByText('50%').style.fontSize).toContain('cqw');
      // The pre-plan desktop formula printed ST and GK at exactly 34px (share 0.5 meets its own
      // >= 34 threshold); the cqw threshold does not print them (22cqw is under 22.1), so this
      // absence proves the cqw print threshold now drives /stats.
      expect(screen.queryAllByText('25%')).toHaveLength(0);
    });
  });

  describe('phone pitch sizing floor (STAT-17 gap closure)', () => {
    // 98-03: the narrowest structurally reachable pitch container, in px. PitchView's grid is
    // `repeat(auto-fill, minmax(168px, 1fr))`; once two columns fit, the narrowest a card can
    // ever be is that 168px track minimum less the card's `border` (2px) and `p-3` (24px)
    // padding — 142px. Corroborated by the 5.11px smallest-label measurement in
    // 98-VERIFICATION.md (5.11 / 3.6cqw = 1.42px per cqw, i.e. a 141.9px container).
    const NARROWEST_PITCH_CONTAINER_PX = 142;
    // The pre-phase desktop formula's own floor — the bar this round's fix must clear.
    const MIN_LEGIBLE_LABEL_PX = 7;

    it('renders the minimum reachable label at or above 7px at the narrowest real pitch container', () => {
      const { labelCqw } = phonePitchSizing(0);
      const labelPx = (labelCqw * NARROWEST_PITCH_CONTAINER_PX) / 100;
      expect(labelPx).toBeGreaterThanOrEqual(MIN_LEGIBLE_LABEL_PX);
    });

    it('has no separate floor constant — the minimum label equals the dot base times the label ratio', () => {
      const { labelCqw } = phonePitchSizing(0);
      expect(labelCqw).toBeCloseTo(
        PHONE_PITCH_SIZING.dotBaseCqw * PHONE_PITCH_SIZING.labelRatio,
        10,
      );
    });

    it('keeps the maximum dot at 27cqw, unchanged from the browser-verified value', () => {
      expect(phonePitchSizing(1).dotCqw).toBe(27);
    });

    it('hides the value label at a share of 0.50 and shows it at 0.52, pinning the print cut point', () => {
      expect(phonePitchSizing(0.5).showValue).toBe(false);
      expect(phonePitchSizing(0.52).showValue).toBe(true);
    });

    it('still encodes share in size — the maximum dot exceeds the minimum dot', () => {
      expect(phonePitchSizing(1).dotCqw).toBeGreaterThan(phonePitchSizing(0).dotCqw);
    });
  });
});
