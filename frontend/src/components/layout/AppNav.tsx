import { NavLink, Link } from 'react-router-dom';

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'Futbold';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

const NAV_ITEMS = [
  { to: '/roster', label: 'Roster' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
  { to: '/stats', label: 'Stats' },
  { to: '/import', label: 'Import' },
] as const;

export function AppNav() {
  return (
    <nav className="border-b bg-background px-6 py-3 flex items-center gap-6">
      <Link to="/" className="flex items-center gap-2 mr-4 no-underline cursor-pointer">
        {logoUrl && (
          <img src={logoUrl} alt={teamName} className="h-10 w-auto object-contain" />
        )}
        <span className="font-bold text-lg">{teamName}</span>
      </Link>
      <div className="flex gap-1">
        {NAV_ITEMS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              isActive
                ? 'px-3 py-1.5 rounded-full bg-foreground text-background text-sm font-medium'
                : 'px-3 py-1.5 rounded-full text-muted-foreground text-sm hover:text-foreground transition-colors'
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
