import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

// eslint-disable-next-line react-refresh/only-export-components
export const PALETTE = [
  'bg-slate-500', 'bg-zinc-500', 'bg-red-500', 'bg-orange-500',
  'bg-amber-500', 'bg-lime-600', 'bg-teal-500', 'bg-cyan-600',
  'bg-sky-500', 'bg-violet-500', 'bg-rose-500', 'bg-indigo-500',
];

// eslint-disable-next-line react-refresh/only-export-components
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map(w => w[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function PlayerAvatar({ name, photoUrl, id }: { name: string; photoUrl: string | null; id: number }) {
  // Card-style color seed: keyed off the player id (never row.index / sort order)
  // per ROST-08 / D-02 / CLAUDE.md — `>>> 0` is the unsigned-modulo form.
  const colorClass = PALETTE[(id >>> 0) % PALETTE.length];
  return (
    <Avatar className="size-10 rounded-full ring-2 ring-[#b8b8c8]">
      {photoUrl && <AvatarImage src={photoUrl} alt={name} />}
      <AvatarFallback className={`text-white text-xs font-medium ${colorClass}`}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
