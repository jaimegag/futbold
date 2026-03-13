interface PlayerViewHeaderProps {
  playerName: string;
  jerseyNumber: number;
  photoUrl: string | null;
}

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

export function PlayerViewHeader({ playerName, jerseyNumber, photoUrl }: PlayerViewHeaderProps) {
  return (
    <header className="border-b bg-background">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
        {logoUrl && (
          <img src={logoUrl} alt={teamName} className="h-8 w-8 object-contain" />
        )}
        <span className="font-semibold text-lg">{teamName}</span>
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
