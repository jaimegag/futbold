import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface PlayerViewHeaderProps {
  playerName: string;
  jerseyNumber: number;
  photoUrl: string | null;
  /**
   * 93-01 D-14: a single optional nav slot reused across every token-mode header instead
   * of three bespoke ones. `emphasis` is a discriminator field, not inferred from the
   * label, so each call site declares its own intent (button = advance, link = return).
   * 108 D-03: renders at the right end of the player row.
   */
  navLink?: { label: string; href: string; emphasis?: 'button' | 'link' };
  /**
   * 108 D-02: when true, the player name renders as the page's `<h1>`. Only the
   * `/players/{id}?token=` call site sets this — the two tournament token pages
   * already render their own `<h1>` (PageShell's title and TournamentDetailPage's
   * tournament name), so they get a `<p>` with the same class string.
   */
  asPageHeading?: boolean;
}

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

export function PlayerViewHeader({
  playerName,
  jerseyNumber,
  photoUrl,
  navLink,
  asPageHeading = false,
}: PlayerViewHeaderProps) {
  const NameTag = asPageHeading ? 'h1' : 'p';
  return (
    <header className="border-b bg-background">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
        {logoUrl && (
          <img src={logoUrl} alt={teamName} className="h-8 w-8 object-contain shrink-0" />
        )}
        {/*
          108 D-08: the team name now wraps in full because the nav control moved to
          the player row below. jsdom cannot observe wrapping; the real proof is the
          phase's real-browser pass (D-10). min-w-0 + break-words (108 WR-01) keep a
          single long unbroken word from overflowing the row, as on the player name.
        */}
        <span className="font-semibold text-lg min-w-0 break-words">{teamName}</span>
      </div>
      <div className="max-w-2xl mx-auto px-4 pb-4 flex items-center gap-3">
        {photoUrl && (
          <img src={photoUrl} alt={playerName} className="h-12 w-12 rounded-full object-cover shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          {/* 108 D-02: exactly one h1 per page — only the /players/{id}?token=
              call site sets asPageHeading. 108 D-05: the name wraps and is
              never clipped. */}
          <NameTag className="text-lg font-semibold break-words">{playerName}</NameTag>
          <p className="text-sm text-muted-foreground">#{jerseyNumber}</p>
        </div>
        {navLink && (
          navLink.emphasis === 'button' ? (
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link to={navLink.href}>{navLink.label}</Link>
            </Button>
          ) : (
            <Link
              to={navLink.href}
              className="text-sm text-muted-foreground hover:underline shrink-0"
            >
              {navLink.label}
            </Link>
          )
        )}
      </div>
    </header>
  );
}
