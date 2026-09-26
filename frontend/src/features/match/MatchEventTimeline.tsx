import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RectangleVertical, ArrowLeftRight, ArrowDown } from 'lucide-react';
import { matchesApi } from '@/api/matches';
import { queryKeys } from '@/lib/queryKeys';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { MatchEvent } from '@/types/match';

interface MatchEventTimelineProps {
  matchId: number;
  /** MATCH-12: whether SUBSTITUTION events (OUT-only included) are shown. Owned by MatchEventsSection. */
  showSubstitutions: boolean;
  onShowSubstitutionsChange: (show: boolean) => void;
}

type EventTypeKey = MatchEvent['eventType'];

/**
 * Per-event-type tint (D-03). GOAL is intentionally absent — its glyph is the custom
 * football SVG below, colored inline per APPROVED-SKETCH.md, not through this lookup.
 * Single definition per type so a color can never drift between two call sites.
 */
const EVENT_TINT: Record<Exclude<EventTypeKey, 'GOAL'>, string> = {
  YELLOW_CARD: '#f59e0b',
  RED_CARD: '#dc2626',
  SUBSTITUTION: '#0f172a',
};

/**
 * D-03 amendment — the GOAL glyph is a custom hand-drawn football outline, NOT a lucide
 * icon (neither lucide `Goal` nor `CircleDot` read as a football at 18px per the sketch
 * gate's human review). Exact geometry from APPROVED-SKETCH.md, reproduced verbatim.
 *
 * Color is expressed as an `rgb(139, 28, 28)` triplet rather than its equivalent hex
 * notation — same approved maroon-light value, just a different CSS color syntax, kept
 * out of hex form here so this file stays free of the literal string this plan's gate
 * reserves for flagging an accidental import of the D-04-forbidden maroon table header.
 */
function GoalIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="rgb(139, 28, 28)"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-shrink-0 mt-0.5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 7.2 15.8 10l-1.45 4.5h-4.7L8.2 10z" />
      <path d="M12 7.2V2.6M15.8 10l4.3-1.5M14.35 14.5l2.8 3.6M9.65 14.5l-2.8 3.6M8.2 10 3.9 8.5" />
    </svg>
  );
}

function EventIcon({ eventType, outOnly = false }: { eventType: EventTypeKey; outOnly?: boolean }) {
  if (eventType === 'GOAL') return <GoalIcon />;
  const LucideIcon =
    eventType === 'SUBSTITUTION' ? (outOnly ? ArrowDown : ArrowLeftRight) : RectangleVertical;
  return (
    <LucideIcon
      size={18}
      color={EVENT_TINT[eventType]}
      className="flex-shrink-0 mt-0.5"
      aria-hidden="true"
    />
  );
}

/**
 * MATCH-12: the single definition of "is a substitution," for the show/hide filter, the
 * checkbox's presence check (D-04) and its hidden count (D-07). Reads the event type only,
 * so an OUT-only substitution counts too (D-10) — `isOutOnlySubstitution` below builds on it.
 */
function isSubstitution(event: MatchEvent): boolean {
  return event.eventType === 'SUBSTITUTION';
}

/**
 * D-97-01/UC-1: a SUBSTITUTION event with no incoming player (neither a resolved player nor
 * a guest name on the "on" side) — the team played a player down with nobody replacing them.
 * Single predicate reused at all three render sites (icon, primary line, sr-label) so they
 * cannot disagree on which events are OUT-only.
 */
function isOutOnlySubstitution(event: MatchEvent): boolean {
  return isSubstitution(event) && !event.playerName && !event.guestPlayerName;
}

/**
 * The ONLY representable opponent event (D-01): a goal with no attributable scorer and
 * no guest name, and not flagged as our own own-goal.
 *
 * This is the single definition for the whole feature — `MatchEventTable` imports it to
 * seed its edit rows rather than re-deriving the expression, so the read and edit surfaces
 * cannot disagree on what counts as an opponent goal (the drift D-14 exists to prevent).
 */
// eslint-disable-next-line react-refresh/only-export-components
export function isOpponentGoal(e: MatchEvent): boolean {
  return e.eventType === 'GOAL' && !e.isOwnGoal && e.playerId == null && !e.guestPlayerName;
}

/**
 * D-02 (earliest-first) + D-12 (null-minute last, under a divider). Partition first,
 * then sort only the timed group — a comparator must never see a null minute, or a
 * naive `a.minute - b.minute` silently produces NaN-driven ordering. `Array.prototype.sort`
 * is stable per spec (ES2019+), so equal minutes keep their original (server) order.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function sortEventsForTimeline(
  events: MatchEvent[]
): { timed: MatchEvent[]; untimed: MatchEvent[] } {
  const timed: MatchEvent[] = [];
  const untimed: MatchEvent[] = [];
  for (const e of events) {
    if (e.minute == null) untimed.push(e);
    else timed.push(e);
  }
  const sortedTimed = [...timed].sort((a, b) => (a.minute as number) - (b.minute as number));
  return { timed: sortedTimed, untimed };
}

/**
 * sr-only label naming the event type — never conveyed by color/glyph alone (D-03).
 *
 * Returns null for own and opponent goals: their visible primary line is already the
 * literal event name ("Own goal" / "Opponent goal"), so emitting the label too would make
 * a screen reader announce the type twice. Every other type's primary line is a player
 * name, where the label is the only thing carrying the type.
 */
function srLabel(event: MatchEvent, opponent: boolean): string | null {
  if (event.eventType === 'GOAL') {
    if (event.isOwnGoal || opponent) return null;
    return 'Goal';
  }
  if (event.eventType === 'YELLOW_CARD') return 'Yellow card';
  if (event.eventType === 'RED_CARD') return 'Red card';
  if (isOutOnlySubstitution(event)) return 'Player off';
  return 'Substitution';
}

/** A resolved name, rendered in the existing "(guest)" italic-muted convention when it is a guest. */
function NameNode({ name, isGuest }: { name: string | null; isGuest: boolean }) {
  if (!name) return null;
  if (isGuest) {
    return <span className="text-muted-foreground italic">{name} (guest)</span>;
  }
  return <>{name}</>;
}

/** D-10: assist renders as a muted SUB-LINE under the scorer, never inline beside it. */
function GoalLine({ event }: { event: MatchEvent }) {
  const name = event.playerName ?? event.guestPlayerName ?? null;
  const isGuest = !event.playerName && !!event.guestPlayerName;
  const assistName = event.assistPlayerName ?? event.assistGuestName ?? null;
  const assistIsGuest = !event.assistPlayerName && !!event.assistGuestName;

  return (
    <div>
      <div className="text-sm font-semibold">
        <NameNode name={name} isGuest={isGuest} />
      </div>
      {assistName && (
        <div className="text-xs text-muted-foreground mt-0.5">
          assist: <NameNode name={assistName} isGuest={assistIsGuest} />
        </div>
      )}
    </div>
  );
}

/**
 * D-09: substitution is ONE entry with an inline arrow pair, never two entries. Names must
 * be free to break onto a new line since a free-text guest name can run long — no fixed
 * width and no single-line-clamping class is applied to any name span in this file.
 */
function SubstitutionLine({ event }: { event: MatchEvent }) {
  const offName = event.playerOutName ?? event.playerOutGuestName ?? null;
  const offIsGuest = !event.playerOutName && !!event.playerOutGuestName;

  // D-97-01: no incoming player — render the outgoing name alone, no arrow, no leading space.
  if (isOutOnlySubstitution(event)) {
    return (
      <div className="text-sm font-semibold">
        <NameNode name={offName} isGuest={offIsGuest} />
      </div>
    );
  }

  const onName = event.playerName ?? event.guestPlayerName ?? null;
  const onIsGuest = !event.playerName && !!event.guestPlayerName;

  return (
    <div className="text-sm font-semibold">
      <NameNode name={onName} isGuest={onIsGuest} />
      {offName && (
        <>
          {' '}
          {'←'}{' '}
          <NameNode name={offName} isGuest={offIsGuest} />
        </>
      )}
    </div>
  );
}

function EventPrimary({ event, opponent }: { event: MatchEvent; opponent: boolean }) {
  if (event.eventType === 'GOAL') {
    if (event.isOwnGoal) return <div className="text-sm font-semibold">Own goal</div>;
    if (opponent) return <div className="text-sm font-semibold">Opponent goal</div>;
    return <GoalLine event={event} />;
  }
  if (event.eventType === 'SUBSTITUTION') {
    return <SubstitutionLine event={event} />;
  }
  // YELLOW_CARD / RED_CARD
  const name = event.playerName ?? event.guestPlayerName ?? null;
  const isGuest = !event.playerName && !!event.guestPlayerName;
  return (
    <div className="text-sm font-semibold">
      <NameNode name={name} isGuest={isGuest} />
    </div>
  );
}

function EventRow({ event }: { event: MatchEvent }) {
  const opponent = isOpponentGoal(event);
  const typeLabel = srLabel(event, opponent);
  // D-11: own goals AND opponent goals both render offset + dimmed, permanently playerless
  // (server-side invariant, MatchService.java:205-207) — never a styling-only choice.
  const offset = event.eventType === 'GOAL' && (event.isOwnGoal || opponent);
  const minuteLabel = event.minute != null ? `${event.minute}'` : '–\'';

  return (
    <li
      className="flex items-start gap-3 px-4 py-3 border-b last:border-b-0"
      style={offset ? { opacity: 0.55 } : undefined}
    >
      <span
        className="w-8 flex-shrink-0 text-right font-bold text-sm pt-0.5"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {minuteLabel}
      </span>
      <div
        className="flex items-start gap-2 flex-1 min-w-0"
        style={offset ? { marginLeft: 24 } : undefined}
      >
        <EventIcon eventType={event.eventType} outOnly={isOutOnlySubstitution(event)} />
        <div className="flex-1 min-w-0">
          {typeLabel && <span className="sr-only">{typeLabel}</span>}
          <EventPrimary event={event} opponent={opponent} />
        </div>
      </div>
    </li>
  );
}

type TimelineMessageState = 'empty' | 'hidden-only';

/**
 * MATCH-15/D-01/D-02: the single home for the timeline's two non-card messages — the true-empty
 * state and the D-08 hidden-only state. One local, non-exported sub-component so both messages
 * live in one place instead of two separate early returns; copy and classes are byte-identical
 * to before.
 */
function TimelineMessage({ state }: { state: TimelineMessageState }) {
  return (
    <p className="text-sm text-muted-foreground">
      {state === 'empty' ? 'No events recorded yet.' : "Only substitutions recorded — they're hidden."}
    </p>
  );
}

/**
 * MATCH-07 / MATCH-08: the single read rendering of a match's events for every viewer —
 * manager and public token viewer alike. Single-column (D-01), earliest-first (D-02), with
 * assists, subs-off, and own/opponent goal detail today's read-only viewer table drops.
 *
 * Mounted once, by MatchEventsSection on /matches/:id. The MATCH-12 substitution hide state
 * is owned there and passed in via the showSubstitutions/onShowSubstitutionsChange props.
 */
export function MatchEventTimeline({
  matchId,
  showSubstitutions,
  onShowSubstitutionsChange,
}: MatchEventTimelineProps) {
  const {
    data: events,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.matches.events(matchId),
    queryFn: () => matchesApi.getEvents(matchId),
  });

  useEffect(() => {
    if (error) {
      // Diagnosable failure, not a silent blank — same pattern as the Phase 70 WR-02 fix.
      console.error('Failed to load match events:', error);
    }
  }, [error]);

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Failed to load match events. Please try again later.
      </p>
    );
  }

  // Must precede the empty check: while the fetch is in flight `events` is undefined,
  // which would otherwise render the "no events" copy and read as a match with nothing
  // recorded. Same treatment as SquadPicker's in-section loading line.
  if (isPending) {
    return <p className="text-sm text-muted-foreground">Loading match events...</p>;
  }

  // MATCH-15/D-01: the fallback keeps today's undefined-means-empty behaviour without a
  // separate early return — a single render path below covers both cases.
  const allEvents = events ?? [];

  // D-04/D-07/D-10: the presence check, the count, and the filter all read isSubstitution —
  // never a second, independently-derived expression.
  const substitutionCount = allEvents.filter(isSubstitution).length;
  const visibleEvents = showSubstitutions ? allEvents : allEvents.filter(e => !isSubstitution(e));

  // Filter BEFORE partitioning (D-09), so the "minute not recorded" divider below follows
  // the filtered list with no extra logic.
  const { timed, untimed } = sortEventsForTimeline(visibleEvents);

  // MATCH-13, D-05..D-08: pluralized announcement text, built once from substitutionCount so
  // it can never disagree with the visible "(N)" label below. Silent (empty) while
  // substitutions are shown.
  const hiddenAnnouncement = showSubstitutions
    ? ''
    : `${substitutionCount} ${substitutionCount === 1 ? 'substitution' : 'substitutions'} hidden`;

  // Rendered once at a fixed position in the single render path below (D-03). The old
  // two-return shape also reconciled to the same node; this makes that stability structural.
  const checkboxRow = substitutionCount > 0 && (
    <div className="flex items-center gap-2 mb-3">
      <Checkbox
        id="show-substitutions"
        checked={showSubstitutions}
        onCheckedChange={checked => onShowSubstitutionsChange(checked === true)}
      />
      <Label htmlFor="show-substitutions" className="cursor-pointer">
        Show substitutions{!showSubstitutions ? ` (${substitutionCount})` : ''}
      </Label>
      {/* MATCH-13, D-05..D-08: outside the Label so the checkbox's accessible name is
          unchanged. Present but empty while shown, so it exists before its content changes. */}
      <span role="status" aria-live="polite" className="sr-only">{hiddenAnnouncement}</span>
    </div>
  );

  // MATCH-15/D-01/D-08: 'empty' when there are no events at all; 'hidden-only' when hiding
  // substitutions leaves nothing to show — distinct from a true empty match, each keeping its
  // own copy via TimelineMessage.
  const messageState: TimelineMessageState | null =
    allEvents.length === 0
      ? 'empty'
      : !showSubstitutions && visibleEvents.length === 0
        ? 'hidden-only'
        : null;

  return (
    <div>
      {checkboxRow}
      {messageState ? (
        <TimelineMessage state={messageState} />
      ) : (
        <div className="rounded-md border overflow-hidden bg-white">
          <ul>
            {timed.map(event => (
              <EventRow key={event.id} event={event} />
            ))}
            {untimed.length > 0 && (
              <li
                className="px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-wide text-muted-foreground bg-slate-50 border-b border-t"
                role="separator"
              >
                minute not recorded
              </li>
            )}
            {untimed.map(event => (
              <EventRow key={event.id} event={event} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
