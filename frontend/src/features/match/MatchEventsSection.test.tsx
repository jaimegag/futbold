import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { MatchEventsSection } from './MatchEventsSection';

// --- Child stubs: no real query fires, and the grid stub exposes a button that ---
// --- drives onDirtyChange so tests can put the grid into a dirty state without ---
// --- reproducing its internals.                                                ---
vi.mock('./MatchEventTimeline', () => ({
  MatchEventTimeline: () => <div data-testid="timeline-stub" />,
}));

vi.mock('./MatchEventTable', () => ({
  MatchEventTable: ({ onDirtyChange }: { onDirtyChange?: (dirty: boolean) => void }) => (
    <div data-testid="grid-stub">
      <button type="button" onClick={() => onDirtyChange?.(true)}>
        make dirty
      </button>
    </div>
  ),
}));

function renderSection(canWrite: boolean) {
  render(
    <MatchEventsSection
      matchId={1}
      squadPlayers={[]}
      allPlayers={[]}
      canWrite={canWrite}
    />
  );
}

describe('MatchEventsSection viewer gating (MATCH-09)', () => {
  it('a viewer (canWrite=false) sees the timeline, no mode button, and no grid stub', () => {
    renderSection(false);

    expect(screen.queryByRole('button', { name: /edit events/i })).toBeNull();
    expect(screen.queryByTestId('grid-stub')).toBeNull();
    expect(screen.queryByTestId('timeline-stub')).toBeTruthy();
  });
});

describe('MatchEventsSection default mode (D-05)', () => {
  it('a manager (canWrite=true) with no interaction sees the timeline by default, no grid', () => {
    renderSection(true);

    expect(screen.queryByTestId('timeline-stub')).toBeTruthy();
    expect(screen.queryByTestId('grid-stub')).toBeNull();
    expect(screen.getByRole('button', { name: /edit events/i })).toBeTruthy();
  });

  it('the manager-edit description copy is absent in timeline mode', () => {
    renderSection(true);

    expect(screen.queryByText(/Log goals, cards, and substitutions/i)).toBeNull();
  });
});

describe('MatchEventsSection mode exclusivity and label swap (D-06/D-08)', () => {
  it('clicking "Edit events" swaps the label to "Back to timeline" and shows the grid, hiding the timeline', () => {
    renderSection(true);

    fireEvent.click(screen.getByRole('button', { name: /edit events/i }));

    expect(screen.getByRole('button', { name: /back to timeline/i })).toBeTruthy();
    expect(screen.queryByTestId('grid-stub')).toBeTruthy();
    expect(screen.queryByTestId('timeline-stub')).toBeNull();
  });

  it('the manager-edit description copy is present in grid mode', () => {
    renderSection(true);

    fireEvent.click(screen.getByRole('button', { name: /edit events/i }));

    expect(screen.queryByText(/Log goals, cards, and substitutions/i)).toBeTruthy();
  });
});

describe('MatchEventsSection dirty-grid discard-or-stay guard (D-07)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('clean grid: "Back to timeline" returns to the timeline without ever calling window.confirm', () => {
    const confirmSpy = vi.spyOn(window, 'confirm');
    renderSection(true);

    fireEvent.click(screen.getByRole('button', { name: /edit events/i }));
    fireEvent.click(screen.getByRole('button', { name: /back to timeline/i }));

    expect(confirmSpy).not.toHaveBeenCalled();
    expect(screen.queryByTestId('timeline-stub')).toBeTruthy();
    expect(screen.queryByTestId('grid-stub')).toBeNull();
    expect(screen.getByRole('button', { name: /edit events/i })).toBeTruthy();
  });

  it('dirty grid, declined: window.confirm returning false leaves the grid mounted and the button unchanged', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderSection(true);

    fireEvent.click(screen.getByRole('button', { name: /edit events/i }));
    fireEvent.click(screen.getByText('make dirty'));
    fireEvent.click(screen.getByRole('button', { name: /back to timeline/i }));

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('grid-stub')).toBeTruthy();
    expect(screen.queryByTestId('timeline-stub')).toBeNull();
    expect(screen.getByRole('button', { name: /back to timeline/i })).toBeTruthy();
  });

  it('dirty grid, accepted: window.confirm returning true discards and returns to the timeline', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderSection(true);

    fireEvent.click(screen.getByRole('button', { name: /edit events/i }));
    fireEvent.click(screen.getByText('make dirty'));
    fireEvent.click(screen.getByRole('button', { name: /back to timeline/i }));

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('timeline-stub')).toBeTruthy();
    expect(screen.queryByTestId('grid-stub')).toBeNull();
    expect(screen.getByRole('button', { name: /edit events/i })).toBeTruthy();
  });
});
