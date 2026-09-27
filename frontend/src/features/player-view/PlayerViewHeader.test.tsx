import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PlayerViewHeader } from './PlayerViewHeader';

// Mirrors the component's own fallback so tests pass both locally (frontend/.env.local
// sets VITE_TEAM_NAME) and in CI (unset, falls back to 'My Team').
const TEAM_NAME = import.meta.env.VITE_TEAM_NAME ?? 'My Team';

type RenderProps = {
  playerName?: string;
  jerseyNumber?: number;
  photoUrl?: string | null;
  navLink?: { label: string; href: string; emphasis?: 'button' | 'link' };
  asPageHeading?: boolean;
};

function renderHeader(props: RenderProps = {}) {
  const { container, unmount } = render(
    <MemoryRouter>
      <PlayerViewHeader
        playerName={props.playerName ?? 'Test Player'}
        jerseyNumber={props.jerseyNumber ?? 7}
        photoUrl={props.photoUrl ?? null}
        navLink={props.navLink}
        asPageHeading={props.asPageHeading}
      />
    </MemoryRouter>,
  );
  const header = container.querySelector('header') as HTMLElement;
  expect(header.children.length).toBe(2);
  const teamRow = header.children[0] as HTMLElement;
  const playerRow = header.children[1] as HTMLElement;
  return { header, teamRow, playerRow, unmount };
}

function classesIn(el: Element): string[] {
  const classes = [el.getAttribute('class') ?? ''];
  el.querySelectorAll('*').forEach((descendant) => {
    classes.push(descendant.getAttribute('class') ?? '');
  });
  return classes;
}

describe('PlayerViewHeader', () => {
  it('VIEW-10: with asPageHeading the player name is the only h1, at the manager heading weight, with #N beneath (D-02, D-04, D-06)', () => {
    const { header } = renderHeader({
      asPageHeading: true,
      navLink: { label: 'Tournaments', href: '/tournaments?token=abc', emphasis: 'button' },
    });

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    const heading = headings[0];
    expect(heading.textContent).toBe('Test Player');
    expect(heading.classList.contains('text-lg')).toBe(true);
    expect(heading.classList.contains('font-semibold')).toBe(true);

    const jersey = screen.getByText('#7');
    expect(jersey.classList.contains('text-sm')).toBe(true);
    expect(jersey.classList.contains('text-muted-foreground')).toBe(true);
    expect(jersey.parentElement).toBe(heading.parentElement);
    expect(heading.nextElementSibling).toBe(jersey);

    const sharedParent = heading.parentElement as HTMLElement;
    expect(sharedParent.classList.contains('min-w-0')).toBe(true);
    expect(sharedParent.classList.contains('flex-1')).toBe(true);

    expect(header.textContent).toBe(`${TEAM_NAME}Test Player#7Tournaments`);
  });

  it('VIEW-11: the Tournaments button sits last on the player row, after the photo and the name block, never on the team row (D-03, D-05, D-07)', () => {
    const { teamRow, playerRow } = renderHeader({
      asPageHeading: true,
      photoUrl: '/photo.jpg',
      navLink: { label: 'Tournaments', href: '/tournaments?token=abc', emphasis: 'button' },
    });

    const link = screen.getByRole('link', { name: 'Tournaments' });
    expect(playerRow.contains(link)).toBe(true);
    expect(teamRow.contains(link)).toBe(false);
    expect(playerRow.classList.contains('items-center')).toBe(true);

    expect(playerRow.children.length).toBe(3);
    const [photo, nameBlock, navControl] = Array.from(playerRow.children);
    expect(photo.tagName).toBe('IMG');
    expect(photo.getAttribute('alt')).toBe('Test Player');
    expect(photo.classList.contains('rounded-full')).toBe(true);
    expect(nameBlock.contains(screen.getByRole('heading', { level: 1 }))).toBe(true);
    expect(navControl).toBe(link);

    expect(link.classList.contains('shrink-0')).toBe(true);
    expect(link.classList.contains('hidden')).toBe(false);
  });

  it('VIEW-11: the team row holds the full team name and no nav control, with no truncation class on the row or inside it (D-08, D-09, D-11)', () => {
    const { teamRow } = renderHeader({
      navLink: { label: 'Tournaments', href: '/tournaments?token=abc', emphasis: 'button' },
    });

    const teamNameEl = within(teamRow).getByText(TEAM_NAME);
    expect(teamNameEl.textContent).toBe(TEAM_NAME);
    expect(teamNameEl.classList.contains('font-semibold')).toBe(true);
    expect(teamNameEl.classList.contains('text-lg')).toBe(true);

    expect(teamRow.classList.contains('items-center')).toBe(true);
    expect(within(teamRow).queryAllByRole('link')).toHaveLength(0);
    expect(within(teamRow).queryAllByRole('button')).toHaveLength(0);

    for (const cls of classesIn(teamRow)) {
      expect(cls).not.toMatch(/\btruncate\b/);
      expect(cls).not.toMatch(/\btext-ellipsis\b/);
    }
  });

  it('WR-01: the team name can shrink and break inside a long unbroken word, like the player name (D-08)', () => {
    const { teamRow } = renderHeader({});

    // Without min-w-0 the flex item keeps its longest word as a width floor, and
    // without break-words that word cannot wrap, so it overflows the row at 360px.
    // jsdom cannot observe the overflow; the browser check lives in 108-VERIFICATION.md.
    const teamNameEl = within(teamRow).getByText(TEAM_NAME);
    expect(teamNameEl.classList.contains('min-w-0')).toBe(true);
    expect(teamNameEl.classList.contains('break-words')).toBe(true);
  });

  it('D-02: without asPageHeading (the two tournament token pages) the name is a p with the identical class string and the header holds no heading', () => {
    const { unmount: unmountH1 } = renderHeader({ asPageHeading: true });
    const h1Class = screen.getByRole('heading', { level: 1 }).getAttribute('class');
    unmountH1();

    const { playerRow } = renderHeader({
      navLink: { label: '← My Card', href: '/players/1?token=abc' },
    });

    expect(screen.queryAllByRole('heading')).toHaveLength(0);
    const nameEl = within(playerRow).getByText('Test Player');
    expect(nameEl.tagName).toBe('P');
    expect(nameEl.getAttribute('class')).toBe(h1Class);
  });

  it('D-03: the ← My Card link also sits last on the player row, never the team row', () => {
    const { teamRow, playerRow } = renderHeader({
      photoUrl: '/photo.jpg',
      navLink: { label: '← My Card', href: '/players/1?token=abc' },
    });

    const link = screen.getByRole('link', { name: '← My Card' });
    expect(playerRow.lastElementChild).toBe(link);
    expect(teamRow.contains(link)).toBe(false);
    expect(link.classList.contains('shrink-0')).toBe(true);
    expect(link.classList.contains('text-muted-foreground')).toBe(true);
    expect(link.classList.contains('hidden')).toBe(false);
  });

  it('VIEW-10 empty edge: no photo leaves the name block and nav only; no navLink leaves the name block alone', () => {
    const { playerRow: withNav, unmount: unmountWithNav } = renderHeader({
      photoUrl: null,
      navLink: { label: 'Tournaments', href: '/tournaments?token=abc', emphasis: 'button' },
    });
    expect(withNav.children.length).toBe(2);
    expect(withNav.querySelector('img')).toBeNull();

    unmountWithNav();

    const { playerRow: noNav } = renderHeader({ photoUrl: null });
    expect(noNav.children.length).toBe(1);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });

  it('VIEW-10 boundary, precision and encoding edges: #1 and #99 render verbatim, and 2- and 100-character names render in full with the wrap class and nothing truncated', () => {
    const LONG_NAME =
      'María-José Ñúñez Østergård de la Peña y Castellanos Villanueva-Fernández Oppenheimer-Brønnøysund Åle';
    expect(LONG_NAME.length).toBe(100);
    expect(LONG_NAME.normalize('NFC')).toBe(LONG_NAME);

    const { unmount: unmountShort } = renderHeader({
      asPageHeading: true,
      playerName: 'Al',
      jerseyNumber: 1,
    });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Al');
    expect(screen.getByText('#1')).toBeDefined();
    unmountShort();

    const { header } = renderHeader({
      asPageHeading: true,
      playerName: LONG_NAME,
      jerseyNumber: 99,
    });
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.textContent).toBe(LONG_NAME);
    expect(heading.classList.contains('break-words')).toBe(true);
    expect(screen.getByText('#99')).toBeDefined();
    expect(header.textContent).not.toMatch(/…/);
    for (const cls of classesIn(header)) {
      expect(cls).not.toMatch(/\btruncate\b/);
      expect(cls).not.toMatch(/\btext-ellipsis\b/);
      expect(cls).not.toMatch(/\bline-clamp\b/);
    }
  });
});
