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

export function PlayerAvatar({ name, photoUrl, index }: { name: string; photoUrl: string | null; index: number }) {
  return (
    <Avatar className="size-8 rounded-full">
      {photoUrl && <AvatarImage src={photoUrl} alt={name} />}
      <AvatarFallback className={`text-white text-xs font-medium ${PALETTE[index % PALETTE.length]}`}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
