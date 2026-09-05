import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

// eslint-disable-next-line react-refresh/only-export-components
export const PALETTE = [
  'bg-slate-500', 'bg-zinc-500', 'bg-red-500', 'bg-orange-500',
  'bg-amber-500', 'bg-lime-600', 'bg-teal-500', 'bg-cyan-600',
  'bg-sky-500', 'bg-violet-500', 'bg-rose-500', 'bg-indigo-500',
];

// eslint-disable-next-line react-refresh/only-export-components
export function initials(name: string): string {
  const result = name
    .trim()
    .split(/\s+/)
    .map(w => w[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
  // IN-03: blank/whitespace-only names would render an empty fallback — more
  // noticeable now the avatar is larger. Fall back to a visible placeholder.
  return result || '?';
}

// Approved-sketch avatar sizing (APPROVED-SKETCH.md §Visual Direction):
// 40px on the desktop table, 36px on the mobile card-stack.
const SIZE_CLASS = { md: 'size-10', sm: 'size-9' } as const;

// Card-style color seed: keyed off the player id (never row.index / sort order)
// per ROST-08 / D-02 / CLAUDE.md — `>>> 0` is the unsigned-modulo form. WR-01 (90-REVIEW.md):
// the single exported definition of this rule — every consumer outside a table row-index
// context (e.g. TopPerformersTable's tie rows) must call this rather than re-deriving it.
// eslint-disable-next-line react-refresh/only-export-components
export function avatarColorClass(id: number): string {
  return PALETTE[(id >>> 0) % PALETTE.length];
}

export function PlayerAvatar({
  name,
  photoUrl,
  id,
  size = 'md',
}: {
  name: string;
  photoUrl: string | null;
  id: number;
  size?: 'sm' | 'md';
}) {
  const colorClass = avatarColorClass(id);
  return (
    <Avatar className={`${SIZE_CLASS[size]} rounded-full ring-2 ring-[#b8b8c8]`}>
      {photoUrl && <AvatarImage src={photoUrl} alt={name} />}
      <AvatarFallback className={`text-white text-xs font-medium ${colorClass}`}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
