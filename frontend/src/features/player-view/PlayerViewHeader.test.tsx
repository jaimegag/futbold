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
  const { container } = render(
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
  return { header, teamRow, playerRow };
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
});
