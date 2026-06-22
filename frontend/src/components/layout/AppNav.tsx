import * as React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, UserCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';
import { useLogout } from '@/features/auth/useAuthMutations';
import { useCanWrite } from '@/hooks/useCanWrite';

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'Futbold';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

const NAV_ITEMS = [
  { to: '/roster', label: 'Roster' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
  { to: '/stats', label: 'Stats' },
  { to: '/cards', label: 'Cards' },
  { to: '/import', label: 'Import' },
] as const;

export function AppNav() {
  const logout = useLogout();
  const canWrite = useCanWrite();
  const [open, setOpen] = React.useState(false);

  const visibleNavItems = NAV_ITEMS.filter(
    item => item.to !== '/import' || canWrite
  );

  return (
    <nav className="sticky top-0 z-20 border-b bg-background px-6 py-3 flex items-center gap-6">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open navigation menu"
        className="h-10 w-10 md:hidden"
        onClick={() => setOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </Button>
      <Link to="/" className="flex items-center gap-2 mr-4 no-underline cursor-pointer">
        {logoUrl && (
          <img src={logoUrl} alt={teamName} className="h-10 w-auto object-contain" />
        )}
        <span className="font-bold text-lg">{teamName}</span>
      </Link>
      <div className="hidden md:flex gap-1">
        {visibleNavItems.map(({ to, label }) => (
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
      <div className="ml-auto hidden md:flex items-center">
        {!canWrite && (
          <span className="text-xs font-medium text-muted-foreground border rounded-full px-2 py-0.5 mr-2">
            Read-only
          </span>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="User menu" className="h-10 w-10">
              <UserCircle className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {logout.isError && (
              <p className="text-sm text-destructive px-2 py-1.5">Logout failed. Please try again.</p>
            )}
            <DropdownMenuItem onClick={() => logout.mutate()}>
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 flex flex-col p-0" showCloseButton={false} aria-describedby={undefined}>
          <SheetHeader className="flex-row items-center justify-between border-b mb-2 px-4 py-3 space-y-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 no-underline cursor-pointer"
            >
              {logoUrl && (
                <img src={logoUrl} alt={teamName} className="h-8 w-auto object-contain" />
              )}
              <span className="font-bold text-base">{teamName}</span>
            </Link>
            {!canWrite && (
              <span className="text-xs font-medium text-muted-foreground border rounded-full px-2 py-0.5">
                Read-only
              </span>
            )}
            <SheetClose asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close navigation menu"
                className="h-10 w-10"
              >
                <X className="h-5 w-5" />
              </Button>
            </SheetClose>
          </SheetHeader>
          <nav className="flex flex-col gap-1 px-3 py-2">
            {visibleNavItems.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center px-3 py-2.5 rounded-full bg-foreground text-background text-base font-medium'
                    : 'flex items-center px-3 py-2.5 rounded-full text-muted-foreground text-base font-medium hover:text-foreground transition-colors'
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="border-t mt-auto px-3 py-3">
            {logout.isError && (
              <p className="text-sm text-destructive px-3 pb-2">Logout failed. Please try again.</p>
            )}
            <Button
              variant="ghost"
              className="w-full justify-start text-destructive hover:text-destructive px-3 py-2.5 text-base"
              onClick={() => logout.mutate()}
            >
              Log out
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
