import { describe, it, expect } from 'vitest';
import { deriveActualRoles, ACTUAL_ROLE_MIN_SHARE } from './actualRole';

describe('deriveActualRoles', () => {
  it('exports ACTUAL_ROLE_MIN_SHARE as 0.10', () => {
    expect(ACTUAL_ROLE_MIN_SHARE).toBe(0.10);
  });

  it('returns [] for an empty positionMinutes array (div-by-zero guard, D-09)', () => {
    expect(deriveActualRoles([])).toEqual([]);
  });

  it('returns [] when total minutes is 0 (div-by-zero guard, D-09)', () => {
    expect(
      deriveActualRoles([{ position: 'GK', minutes: 0 }, { position: 'CB', minutes: 0 }])
    ).toEqual([]);
  });

  it('drops a one-off cameo position below the 10% share threshold (D-07)', () => {
    // A defender with 3 minutes at ST out of 300 total should not surface ST.
    const result = deriveActualRoles([
      { position: 'CB', minutes: 297 },
      { position: 'ST', minutes: 3 },
    ]);
    expect(result).toEqual(['CB']);
  });

  it('sorts by minutes descending and caps at the top 3', () => {
    const result = deriveActualRoles([
      { position: 'CB', minutes: 50 },
      { position: 'ST', minutes: 200 },
      { position: 'CM', minutes: 150 },
      { position: 'CAM', minutes: 100 },
      { position: 'RB', minutes: 80 },
    ]);
    // All 5 clear 10% of 580 total (58 min), but result is capped at top 3 by minutes.
    expect(result).toEqual(['ST', 'CM', 'CAM']);
  });

  it('computes share from raw minutes, not from summing pre-rounded percentages', () => {
    // total = 91: GK share = 82/91 = 90.1% (included).
    // CB share = 9/91 = 9.89% — correctly EXCLUDED under the raw-ratio rule (< 0.10).
    // A buggy implementation that rounded each share to a percentage first
    // (Math.round(9/91*100) === 10) would incorrectly include CB. This case
    // catches that regression.
    const result = deriveActualRoles([
      { position: 'GK', minutes: 82 },
      { position: 'CB', minutes: 9 },
    ]);
    expect(result).toEqual(['GK']);
  });

  it('returns a normal multi-position role for a typical utility player', () => {
    const result = deriveActualRoles([
      { position: 'CM', minutes: 120 },
      { position: 'CDM', minutes: 60 },
      { position: 'CAM', minutes: 20 },
    ]);
    // total = 200: CM 60%, CDM 30%, CAM 10% — all clear the ≥10% threshold, all 3 kept.
    expect(result).toEqual(['CM', 'CDM', 'CAM']);
  });
});
