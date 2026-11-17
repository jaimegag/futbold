import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { ImportDialog } from './ImportDialog';
import type { Tournament } from '@/types/tournament';
import type { Match } from '@/types/match';
import type { ConfirmRequest, ParseResponse } from '@/types/import';

vi.mock('@/api/tournaments', () => ({
  tournamentsApi: { getAll: vi.fn() },
}));
vi.mock('@/api/matches', () => ({
  matchesApi: { getAll: vi.fn() },
}));
vi.mock('@/api/imports', () => ({
  importsApi: { parse: vi.fn(), confirm: vi.fn(), listLog: vi.fn() },
}));

import { tournamentsApi } from '@/api/tournaments';
import { matchesApi } from '@/api/matches';
import { importsApi } from '@/api/imports';

const mockTournaments = tournamentsApi.getAll as ReturnType<typeof vi.fn>;
const mockMatches = matchesApi.getAll as ReturnType<typeof vi.fn>;
const mockParse = importsApi.parse as ReturnType<typeof vi.fn>;
const mockConfirm = importsApi.confirm as ReturnType<typeof vi.fn>;

function tournament(id: number, name: string, squadSize: number | null): Tournament {
  return {
    id,
    name,
    format: 'LEAGUE',
    season: null,
    startDate: null,
    endDate: null,
    gameDuration: 50,
    squadSize,
    isActive: true,
    hasMatches: false,
  };
}

function match(
  id: number,
  tournamentId: number,
  opponent: string,
  matchDate: string,
  formation: Match['formation'],
): Match {
  return {
    id,
    tournamentId,
    tournamentName: 'T',
    matchDate,
    opponent,
    venue: null,
    homeAway: null,
    status: 'COMPLETED',
    goalsFor: null,
    goalsAgainst: null,
    penaltyFor: null,
    penaltyAgainst: null,
    round: null,
    formation,
    result: null,
  };
}

const TOURNAMENTS: Tournament[] = [
  tournament(1, 'Nine League', 9),
  tournament(2, 'Seven League', 7),
  tournament(3, 'Eleven Cup', 11),
  tournament(4, 'Legacy League', null),
  tournament(5, 'Second Nine', 9),
];

const MATCHES: Match[] = [
  match(10, 1, 'Stored Flat FC', '2026-09-01', '1-3-2-3'),
  match(11, 1, 'No Formation FC', '2026-09-02', null),
  match(12, 2, 'Seven Side FC', '2026-09-03', null),
];

const PARSE_RESPONSE: ParseResponse = {
  csvOpponent: 'Harbourside FC',
  csvMatchDate: '2026-09-26',
  csvGoalsFor: 3,
  csvGoalsAgainst: 1,
  playerMappings: [
    {
      csvName: 'Owen',
      minutesPlayed: 60,
      positionMinutes: [{ position: 'GK', minutes: 60 }],
      status: 'MATCHED',
      matchedPlayerId: 1,
      matchedPlayerName: 'Owen Marsh',
      candidates: [],
      isStarter: true,
    },
  ],
  isReimport: false,
  manuallyEditedPlayerNames: [],
  scoreConflict: null,
  goalEvents: [],
  subEvents: [],
};

function renderDialog() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ImportDialog open onOpenChange={vi.fn()} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function comboboxes() {
  return screen.getAllByRole('combobox');
}

async function pick(trigger: HTMLElement, optionName: string | RegExp) {
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
  fireEvent.click(trigger);
  const option = await screen.findByRole('option', { name: optionName });
  fireEvent.pointerUp(option);
  fireEvent.click(option);
}

async function upload() {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, {
    target: { files: [new File(['csv'], 'game.csv', { type: 'text/csv' })] },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Upload & Preview' }));
  return screen.findByRole('button', { name: 'Confirm Import' });
}

async function uploadAndConfirm(): Promise<ConfirmRequest> {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, {
    target: { files: [new File(['csv'], 'game.csv', { type: 'text/csv' })] },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Upload & Preview' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Confirm Import' }));
  await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));
  return mockConfirm.mock.calls[0][0] as ConfirmRequest;
}

async function switchToAttach() {
  await pick(comboboxes()[0], 'Attach to existing match');
}

async function pickMatch(label: RegExp) {
  await waitFor(() => expect(mockMatches).toHaveBeenCalled());
  await pick(comboboxes()[1], label);
}

// Wait for the tournaments query to resolve (the Tournament options only exist after it does).
async function pickTournament(name: string) {
  await waitFor(() => expect(mockTournaments).toHaveBeenCalled());
  // comboboxes()[1] is the Tournament trigger in create mode.
  await pick(comboboxes()[1], name);
}

describe('ImportDialog Formation picker (IMPT-18)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom does not implement these; Radix Select needs them to open in tests.
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    mockTournaments.mockResolvedValue(TOURNAMENTS);
    mockMatches.mockResolvedValue(MATCHES);
    mockParse.mockResolvedValue(PARSE_RESPONSE);
    mockConfirm.mockResolvedValue({ matchId: 99, statsWritten: 1, eventsWritten: 0 });
  });

  it('create mode, 9v9: Formation starts on the default and its pick reaches confirm', async () => {
    renderDialog();
    await pickTournament('Nine League');

    const formation = await screen.findByLabelText('Formation');
    expect(formation.textContent).toContain('1-2-1-2-2-1 (default)');

    await pick(formation, '1-3-2-3');
    await waitFor(() => expect(screen.getByLabelText('Formation').textContent).toBe('1-3-2-3'));

    const req = await uploadAndConfirm();
    expect(req.formation).toBe('1-3-2-3');
    expect(req.tournamentId).toBe(1);

    // D-116-01: parse never carries the formation.
    expect(mockParse).toHaveBeenCalledTimes(1);
    expect(mockParse.mock.calls[0]).toHaveLength(3);
    expect(JSON.stringify(mockParse.mock.calls[0].slice(1))).not.toContain('1-3-2-3');
  });

  it.each([
    ['Seven League (7v7)', 'Seven League'],
    ['Eleven Cup (11v11)', 'Eleven Cup'],
    ['Legacy League (null squad size)', 'Legacy League'],
  ])('create mode, %s: no Formation field and confirm carries no formation', async (_label, name) => {
    renderDialog();
    await pickTournament(name);

    expect(screen.queryByLabelText('Formation')).toBeNull();

    const req = await uploadAndConfirm();
    expect(req.formation).toBeUndefined();
    expect('formation' in JSON.parse(JSON.stringify(req))).toBe(false);
  });

  it('no tournament selected yet (create) and no match selected yet (attach): no Formation field', async () => {
    renderDialog();
    await waitFor(() => expect(mockTournaments).toHaveBeenCalled());
    expect(screen.queryByLabelText('Formation')).toBeNull();

    await switchToAttach();
    await waitFor(() => expect(mockMatches).toHaveBeenCalled());
    expect(screen.queryByLabelText('Formation')).toBeNull();
  });

  it('create: pick 1-3-2-3 on Nine League, then switch to Seven League: field disappears and confirm sends no formation', async () => {
    renderDialog();
    await pickTournament('Nine League');
    await pick(await screen.findByLabelText('Formation'), '1-3-2-3');
    await waitFor(() => expect(screen.getByLabelText('Formation').textContent).toBe('1-3-2-3'));

    await pick(comboboxes()[1], 'Seven League');
    await waitFor(() => expect(screen.queryByLabelText('Formation')).toBeNull());

    const req = await uploadAndConfirm();
    expect(req.formation).toBeUndefined();
    expect(req.tournamentId).toBe(2);
  });

  it('create: pick 1-3-2-3 on Nine League, then switch to Second Nine (9v9): the pick is discarded', async () => {
    renderDialog();
    await pickTournament('Nine League');
    await pick(await screen.findByLabelText('Formation'), '1-3-2-3');
    await waitFor(() => expect(screen.getByLabelText('Formation').textContent).toBe('1-3-2-3'));

    await pick(comboboxes()[1], 'Second Nine');
    await waitFor(() =>
      expect(screen.getByLabelText('Formation').textContent).toContain('1-2-1-2-2-1 (default)'),
    );
  });

  it('attach: Stored Flat FC (9v9, stores 1-3-2-3) opens on 1-3-2-3 and confirming untouched sends it', async () => {
    renderDialog();
    await switchToAttach();
    await pickMatch(/Stored Flat FC/);

    await waitFor(() => expect(screen.getByLabelText('Formation').textContent).toBe('1-3-2-3'));

    const req = await uploadAndConfirm();
    expect(req.formation).toBe('1-3-2-3');
    expect(req.matchId).toBe(10);
  });

  it('attach: No Formation FC (9v9, stores null) opens on the default', async () => {
    renderDialog();
    await switchToAttach();
    await pickMatch(/No Formation FC/);

    await waitFor(() =>
      expect(screen.getByLabelText('Formation').textContent).toContain('1-2-1-2-2-1 (default)'),
    );
  });

  it('attach: Seven Side FC (7v7): no field and confirm carries no formation', async () => {
    renderDialog();
    await switchToAttach();
    await pickMatch(/Seven Side FC/);

    expect(screen.queryByLabelText('Formation')).toBeNull();

    const req = await uploadAndConfirm();
    expect(req.formation).toBeUndefined();
    expect(req.matchId).toBe(12);
  });

  it('attach, tournaments list never resolves: no field and confirm carries no formation (UI-SPEC E2 error)', async () => {
    mockTournaments.mockReturnValue(new Promise(() => {}));
    renderDialog();
    await switchToAttach();
    await pickMatch(/Stored Flat FC/);

    expect(screen.queryByLabelText('Formation')).toBeNull();

    const req = await uploadAndConfirm();
    expect(req.formation).toBeUndefined();
    expect(req.matchId).toBe(10);
  });

  it('Back from preview keeps the pick', async () => {
    renderDialog();
    await pickTournament('Nine League');
    await pick(await screen.findByLabelText('Formation'), '1-3-2-3');
    await waitFor(() => expect(screen.getByLabelText('Formation').textContent).toBe('1-3-2-3'));

    await upload();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));

    const formation = await screen.findByLabelText('Formation');
    expect(formation.textContent).toBe('1-3-2-3');
  });
});

// Phase 116 WR-01: the tournament's format is shown before confirm, so a 7v7 tournament left on
// the form's default of 9 is visible before CM is written as CDM.
describe('ImportDialog format note (116 WR-01)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    mockTournaments.mockResolvedValue(TOURNAMENTS);
    mockMatches.mockResolvedValue(MATCHES);
  });

  it.each([
    ['Nine League', '9v9 tournament'],
    ['Seven League', '7v7 tournament'],
    ['Eleven Cup', '11v11 tournament'],
    ['Legacy League', '7v7 tournament'],
  ])('create mode, %s: shows "%s"', async (name, note) => {
    renderDialog();
    await pickTournament(name);
    expect(await screen.findByText(note)).toBeTruthy();
  });

  it('attach mode shows the selected match tournament format', async () => {
    renderDialog();
    await switchToAttach();
    await pickMatch(/Seven Side FC/);
    expect(await screen.findByText('7v7 tournament')).toBeTruthy();
  });

  it('nothing selected yet: no format note', async () => {
    renderDialog();
    await waitFor(() => expect(mockTournaments).toHaveBeenCalled());
    expect(screen.queryByText(/v\d+ tournament$/)).toBeNull();
  });
});

// Phase 138 IMPT-22/IMPT-23: below md each CSV row is a card whose dropdown is the same PlayerSelect
// the table renders, so a phone pick and a table pick are one resolvedOverrides entry.
const PHONE_PARSE: ParseResponse = {
  ...PARSE_RESPONSE,
  playerMappings: [
    {
      csvName: 'Owen',
      minutesPlayed: 60,
      positionMinutes: [{ position: 'GK', minutes: 60 }],
      status: 'MATCHED',
      matchedPlayerId: 1,
      matchedPlayerName: 'Owen Marsh',
      candidates: [],
      isStarter: true,
    },
    {
      csvName: 'Felix',
      minutesPlayed: 45,
      positionMinutes: [{ position: 'CM', minutes: 45 }],
      status: 'AMBIGUOUS',
      matchedPlayerId: null,
      matchedPlayerName: null,
      candidates: [
        { playerId: 11, playerName: 'Felix Amory' },
        { playerId: 7, playerName: 'Felix Pike' },
      ],
      isStarter: false,
    },
    {
      csvName: 'Zeb',
      minutesPlayed: 30,
      positionMinutes: [],
      status: 'UNRECOGNIZED',
      matchedPlayerId: null,
      matchedPlayerName: null,
      candidates: [
        { playerId: 1, playerName: 'Owen Marsh' },
        { playerId: 11, playerName: 'Felix Amory' },
        { playerId: 7, playerName: 'Felix Pike' },
      ],
      isStarter: false,
    },
  ],
};

describe('ImportDialog phone card stack (IMPT-22, 138 D-01, D-07)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    mockTournaments.mockResolvedValue(TOURNAMENTS);
    mockMatches.mockResolvedValue(MATCHES);
    mockParse.mockResolvedValue(PARSE_RESPONSE);
    mockConfirm.mockResolvedValue({ matchId: 99, statsWritten: 1, eventsWritten: 0 });
  });

  it('sets a player, Guest and Skip from the phone cards; the table mirrors each pick and Confirm sends them', async () => {
    mockParse.mockResolvedValueOnce(PHONE_PARSE);
    renderDialog();
    await pickTournament('Seven League');
    await upload();

    const dialog = screen.getByRole('dialog');
    expect(dialog.classList.contains('max-h-[calc(100dvh-2rem)]')).toBeTruthy();
    expect(dialog.classList.contains('overflow-y-auto')).toBeTruthy();

    const cards = screen.getByTestId('import-preview-cards');
    const stepRoot = [...dialog.children].find(c => c.contains(cards))!;
    expect(stepRoot.classList.contains('min-w-0')).toBeTruthy();

    expect(screen.getByText('Resolve all ambiguous players before confirming.')).toBeTruthy();
    const confirmBtn = screen.getByRole('button', { name: 'Confirm Import' }) as HTMLButtonElement;
    expect(confirmBtn.disabled).toBe(true);

    function cardFor(csvName: string): HTMLElement {
      const card = within(cards)
        .getAllByTestId('import-preview-card')
        .find(c => within(c).getByTestId('import-preview-card-name').textContent === csvName);
      expect(card).toBeTruthy();
      return card as HTMLElement;
    }

    await pick(within(cardFor('Owen')).getByRole('combobox'), /Skip this player/);
    await pick(within(cardFor('Felix')).getByRole('combobox'), 'Felix Pike');
    await pick(within(cardFor('Zeb')).getByRole('combobox'), /Guest/);

    await waitFor(() =>
      expect(screen.queryByText('Resolve all ambiguous players before confirming.')).toBeNull(),
    );

    const cardBoxes = within(cards).getAllByRole('combobox');
    const tableBoxes = within(screen.getByTestId('import-preview-table')).getAllByRole('combobox');
    expect(tableBoxes).toHaveLength(cardBoxes.length);
    cardBoxes.forEach((box, i) => {
      expect(tableBoxes[i].textContent).toBe(box.textContent);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Import' }));
    await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));
    const req = mockConfirm.mock.calls[0][0] as ConfirmRequest;
    expect(req.players).toEqual([
      { playerId: 7, minutesPlayed: 45, positionMinutes: [{ position: 'CM', minutes: 45 }], isStarter: false },
    ]);
  });
});

describe('ImportDialog upload-step trigger fit (138-02 rule 2(b))', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    mockTournaments.mockResolvedValue(TOURNAMENTS);
    mockMatches.mockResolvedValue(MATCHES);
  });

  // The w-fit Tournament trigger grew past the 360px dialog with a 40-character name (measured in
  // 138-BROWSER-CHECK.md). Assert the cap and that the label truncates on an inner span, never on
  // the flex trigger <button> or the flex select-value span (CLAUDE.md, UI Components).
  function expectCappedTrigger(trigger: HTMLElement, label: HTMLElement) {
    expect(trigger.classList.contains('max-w-full')).toBe(true);
    expect(label.tagName).not.toBe('BUTTON');
    expect(label.getAttribute('data-slot')).not.toBe('select-value');
    expect(label.closest('[data-slot="select-value"]')).not.toBeNull();
    expect(label.classList.contains('truncate')).toBe(true);
    expect(label.classList.contains('block')).toBe(true);
    expect(label.classList.contains('min-w-0')).toBe(true);
  }

  it('create: the Tournament trigger is capped and its label truncates on an inner span', async () => {
    renderDialog();
    await pickTournament('Nine League');
    const trigger = comboboxes()[1];
    await waitFor(() => expect(trigger.textContent).toBe('Nine League'));
    expectCappedTrigger(trigger, within(trigger).getByText('Nine League'));
  });

  it('attach: the Match trigger is capped and its label truncates on an inner span', async () => {
    renderDialog();
    await switchToAttach();
    await pickMatch(/Stored Flat FC/);
    const trigger = comboboxes()[1];
    await waitFor(() => expect(trigger.textContent).toBe('Stored Flat FC — 2026-09-01'));
    expectCappedTrigger(trigger, within(trigger).getByText('Stored Flat FC — 2026-09-01'));
  });
});

describe('ImportDialog side gutter (138 review WR-01)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTournaments.mockResolvedValue(TOURNAMENTS);
  });

  // tailwind-merge let a bare max-w-4xl displace the primitive's max-w-[calc(100%-2rem)], so the
  // dialog ran edge to edge on phones. Assert the gutter class survives the merge, and the desktop
  // cap stays inside it.
  it('keeps the 1rem side gutter below sm and caps the width at 56rem above it', () => {
    renderDialog();
    const dialog = screen.getByRole('dialog');
    expect(dialog.classList.contains('max-w-[calc(100%-2rem)]')).toBe(true);
    expect(dialog.classList.contains('max-w-4xl')).toBe(false);
    expect(dialog.classList.contains('sm:max-w-[min(56rem,calc(100%-2rem))]')).toBe(true);
  });
});
