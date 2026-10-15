import { describe, it, expect } from 'vitest';
import type { PositionMinute } from '@/api/playerView';
import { CARD_BADGE_CAP, selectCardBadges } from './cardBadges';

// Fixtures: API order is deliberately not pitch order.
const WORST_CASE: PositionMinute[] = [
  { position: 'RCM', minutes: 150 },
  { position: 'GK', minutes: 30 },
  { position: 'CAM', minutes: 300 },
  { position: 'LB', minutes: 50 },
  { position: 'LCB', minutes: 90 },
  { position: 'CDM', minutes: 120 },
  { position: 'RCB', minutes: 60 },
  { position: 'LCM', minutes: 200 },
];
// RCB precedes LB in the input; both have 64 minutes, so LB (earlier in pitch order) must win.
const TIE: PositionMinute[] = [
  { position: 'CAM', minutes: 300 },
  { position: 'LCM', minutes: 200 },
  { position: 'RCM', minutes: 150 },
  { position: 'CDM', minutes: 120 },
  { position: 'LCB', minutes: 102 },
  { position: 'RCB', minutes: 64 },
  { position: 'LB', minutes: 64 },
];
// LB 58 and RCB 62 both round to 6%; raw minutes decide, so RCB is kept.
const RAW: PositionMinute[] = [
  { position: 'CAM', minutes: 300 },
  { position: 'LCM', minutes: 200 },
  { position: 'RCM', minutes: 150 },
  { position: 'CDM', minutes: 120 },
  { position: 'LCB', minutes: 110 },
  { position: 'LB', minutes: 58 },
  { position: 'RCB', minutes: 62 },
];
const SIX: PositionMinute[] = [
  { position: 'ST', minutes: 100 },
  { position: 'LB', minutes: 60 },
  { position: 'RW', minutes: 50 },
  { position: 'CB', minutes: 40 },
  { position: 'GK', minutes: 30 },
  { position: 'CM', minutes: 20 },
];
const TWO: PositionMinute[] = [
  { position: 'CB', minutes: 600 },
  { position: 'ST', minutes: 300 },
];
const UNKNOWN_AT_CUT: PositionMinute[] = [
  { position: 'CAM', minutes: 300 },
  { position: 'LCM', minutes: 200 },
  { position: 'RCM', minutes: 150 },
  { position: 'CDM', minutes: 120 },
  { position: 'LCB', minutes: 102 },
  { position: 'XX', minutes: 64 },
  { position: 'RCB', minutes: 64 },
];
const UNKNOWN_SMALL: PositionMinute[] = [
  { position: 'XX', minutes: 50 },
  { position: 'GK', minutes: 10 },
];

const summarize = (bs: { position: string; minutes: number; pct: number }[]) =>
  bs.map(b => `${b.position} ${b.minutes}/${b.pct}`);

describe('selectCardBadges', () => {
  it('has a cap of 6 (CARD-25)', () => {
    expect(CARD_BADGE_CAP).toBe(6);
  });

  it('keeps the 6 positions with the most minutes and shows them in GK→ST pitch order (CARD-25, D-01)', () => {
    expect(selectCardBadges(WORST_CASE)).toEqual([
      { position: 'LCB', minutes: 90, pct: 9 },
      { position: 'RCB', minutes: 60, pct: 6 },
      { position: 'CDM', minutes: 120, pct: 12 },
      { position: 'LCM', minutes: 200, pct: 20 },
      { position: 'CAM', minutes: 300, pct: 30 },
      { position: 'RCM', minutes: 150, pct: 15 },
    ]);
  });

  it('gives a 6th-place minutes tie to the position earlier in pitch order (D-01)', () => {
    expect(summarize(selectCardBadges(TIE))).toEqual([
      'LB 64/6',
      'LCB 102/10',
      'CDM 120/12',
      'LCM 200/20',
      'CAM 300/30',
      'RCM 150/15',
    ]);
  });

  it('ranks by raw minutes, not the rounded percentage (D-01)', () => {
    const shown = selectCardBadges(RAW).map(b => b.position);
    expect(shown).toContain('RCB');
    expect(shown).not.toContain('LB');
    expect(shown).toEqual(['LCB', 'RCB', 'CDM', 'LCM', 'CAM', 'RCM']);
  });

  it('keeps each percentage as a share of all minutes, hidden positions included (D-04)', () => {
    const badges = selectCardBadges(WORST_CASE);
    expect(badges.map(b => b.pct)).toEqual([9, 6, 12, 20, 30, 15]);
    expect(badges.reduce((s, b) => s + b.pct, 0)).toBe(92);
  });

  it('returns every position unchanged for 6 or fewer (CARD-26)', () => {
    expect(summarize(selectCardBadges(SIX))).toEqual([
      'GK 30/10',
      'LB 60/20',
      'CB 40/13',
      'CM 20/7',
      'ST 100/33',
      'RW 50/17',
    ]);
    expect(summarize(selectCardBadges(TWO))).toEqual(['CB 600/67', 'ST 300/33']);
  });

  it('returns no badges for an empty breakdown, one 100% badge for a single position, and 0% when no minutes were played', () => {
    expect(selectCardBadges([])).toEqual([]);
    expect(selectCardBadges([{ position: 'GK', minutes: 90 }])).toEqual([
      { position: 'GK', minutes: 90, pct: 100 },
    ]);
    expect(selectCardBadges([{ position: 'GK', minutes: 0 }])).toEqual([
      { position: 'GK', minutes: 0, pct: 0 },
    ]);
  });

  it('keeps the 999 sentinel for an unknown code: shown last, and losing a minutes tie at the cut', () => {
    // Unknown XX precedes RCB in the input and ties it at 64: the known code wins the cut.
    const atCut = selectCardBadges(UNKNOWN_AT_CUT).map(b => b.position);
    expect(atCut).toContain('RCB');
    expect(atCut).not.toContain('XX');
    // Unknown code displays after every known code.
    expect(selectCardBadges(UNKNOWN_SMALL).map(b => `${b.position} ${b.pct}`)).toEqual(['GK 17', 'XX 83']);
  });
});
