import { describe, it, expect } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { createElement } from 'react';
import { initials, PALETTE, PlayerAvatar } from './PlayerAvatar';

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

describe('PlayerAvatar fallback color seed (ROST-08 / D-02)', () => {
  // The fallback color must be keyed off the player id via the unsigned-modulo
  // form `PALETTE[(id >>> 0) % PALETTE.length]` — never row.index (birthday-paradox
  // collisions) and never Math.abs (INT_MIN overflow). These tests guard the exact
  // seeding rule the phase switched to in 71-03.
  function fallbackClass(id: number, name = 'Test Player'): string {
    render(createElement(PlayerAvatar, { name, photoUrl: null, id }));
    // AvatarFallback renders the initials synchronously when no image is present.
    const el = screen.getByText(initials(name));
    const cls = el.className;
    cleanup();
    return cls;
  }

  it('picks the palette entry at (id % PALETTE.length)', () => {
    for (let id = 0; id < PALETTE.length; id++) {
      expect(fallbackClass(id)).toContain(PALETTE[id]);
    }
  });

  it('wraps by modulo — id and id+PALETTE.length share a color, proving the seed is id-based', () => {
    const a = fallbackClass(2);
    const b = fallbackClass(2 + PALETTE.length);
    expect(a).toContain(PALETTE[2]);
    expect(b).toContain(PALETTE[2]);
  });

  it('gives different ids different colors (color is not constant / not order-derived)', () => {
    expect(fallbackClass(0)).not.toContain(PALETTE[1]);
    expect(fallbackClass(1)).toContain(PALETTE[1]);
  });

  it('handles a very large id via the unsigned form without overflow', () => {
    // (2147483650 >>> 0) stays positive; the result must still be a valid palette class.
    const cls = fallbackClass(2147483650);
    expect(PALETTE.some(c => cls.includes(c))).toBe(true);
  });
});
