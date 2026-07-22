import { describe, it, expect } from 'vitest';
import { initials, PALETTE } from './PlayerAvatar';

describe('initials', () => {
  it('takes the first letter of the first two words, uppercased', () => {
    expect(initials('Marco Delgado')).toBe('MD');
    expect(initials('teo bravo')).toBe('TB');
  });

  it('caps at two letters for longer names', () => {
    expect(initials('Rafa De Los Santos')).toBe('RD');
  });

  it('handles a single-word name', () => {
    expect(initials('Ronaldinho')).toBe('R');
  });

  it('falls back to "?" for a blank or whitespace-only name (IN-03)', () => {
    expect(initials('')).toBe('?');
    expect(initials('   ')).toBe('?');
  });
});

describe('PALETTE', () => {
  it('is a non-empty list of Tailwind bg-* classes', () => {
    expect(PALETTE.length).toBeGreaterThan(0);
    expect(PALETTE.every(c => c.startsWith('bg-'))).toBe(true);
  });
});
