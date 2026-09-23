import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { MatchEventsSection } from './MatchEventsSection';

// --- Child stubs: no real query fires, and the grid stub exposes a button that ---
// --- drives onDirtyChange so tests can put the grid into a dirty state without ---
// --- reproducing its internals.                                                ---
vi.mock('./MatchEventTimeline', () => ({
  MatchEventTimeline: ({
    showSubstitutions,
    onShowSubstitutionsChange,
  }: {
    showSubstitutions: boolean;
    onShowSubstitutionsChange: (show: boolean) => void;
  }) => (
    <div data-testid="timeline-stub" data-show-substitutions={String(showSubstitutions)}>
      <button type="button" onClick={() => onShowSubstitutionsChange(!showSubstitutions)}>
        toggle subs
      </button>
    </div>
  ),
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
  return render(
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

describe('MatchEventsSection substitution toggle state (MATCH-12)', () => {
  it('defaults to shown for both a viewer and a manager on first render (D-05, SC-2)', () => {
    const viewer = renderSection(false);
    expect(
      screen.getByTestId('timeline-stub').getAttribute('data-show-substitutions')
    ).toBe('true');
    viewer.unmount();

    renderSection(true);
    expect(
      screen.getByTestId('timeline-stub').getAttribute('data-show-substitutions')
    ).toBe('true');
  });

  it('the hidden state survives an Edit events -> Back to timeline round trip (D-03, D-06)', () => {
    renderSection(true);

    fireEvent.click(screen.getByText('toggle subs'));
    expect(
      screen.getByTestId('timeline-stub').getAttribute('data-show-substitutions')
    ).toBe('false');

    // D-03: the control lives inside the timeline, so it never renders beside the grid.
    fireEvent.click(screen.getByRole('button', { name: /edit events/i }));
    expect(screen.queryByTestId('timeline-stub')).toBeNull();
    expect(screen.queryByText('toggle subs')).toBeNull();

    // Clean grid: "Back to timeline" never confirms.
    fireEvent.click(screen.getByRole('button', { name: /back to timeline/i }));
    expect(
      screen.getByTestId('timeline-stub').getAttribute('data-show-substitutions')
    ).toBe('false');
  });

  it('resets to shown on a fresh mount — nothing is persisted (D-06, SC-2)', () => {
    const first = renderSection(true);
    fireEvent.click(screen.getByText('toggle subs'));
    expect(
      screen.getByTestId('timeline-stub').getAttribute('data-show-substitutions')
    ).toBe('false');
    first.unmount();

    renderSection(true);
    expect(
      screen.getByTestId('timeline-stub').getAttribute('data-show-substitutions')
    ).toBe('true');
  });

  it('the toggle is not gated on canWrite — a viewer can hide substitutions too (D-05)', () => {
    renderSection(false);

    fireEvent.click(screen.getByText('toggle subs'));
    expect(
      screen.getByTestId('timeline-stub').getAttribute('data-show-substitutions')
    ).toBe('false');
  });
});
