import { NavLink } from 'react-router-dom';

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
      <span className="font-bold text-lg mr-4">Futbold</span>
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
