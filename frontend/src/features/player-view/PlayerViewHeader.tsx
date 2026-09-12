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
   */
  navLink?: { label: string; href: string; emphasis?: 'button' | 'link' };
}

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

export function PlayerViewHeader({ playerName, jerseyNumber, photoUrl, navLink }: PlayerViewHeaderProps) {
  return (
    <header className="border-b bg-background">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3 justify-between">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {logoUrl && (
            <img src={logoUrl} alt={teamName} className="h-8 w-8 object-contain shrink-0" />
          )}
          {/*
            93-01 E1/overflow: the CLAUDE.md flex trap — truncation classes live on this
            inner span, never on the flex row itself, so the trailing navLink control stays
            fully visible and tappable at 360px and the team name yields. jsdom cannot
            observe this; the real proof is the phase's browser pass.
          */}
          <span className="font-semibold text-lg truncate block min-w-0">{teamName}</span>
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
      <div className="max-w-2xl mx-auto px-4 pb-4 flex items-center gap-3">
        {photoUrl && (
          <img src={photoUrl} alt={playerName} className="h-12 w-12 rounded-full object-cover" />
        )}
        <p className="text-sm text-muted-foreground">
          #{jerseyNumber} — {playerName}
        </p>
      </div>
    </header>
  );
}
