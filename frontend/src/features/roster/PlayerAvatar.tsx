import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

const PALETTE = [
  'bg-slate-500', 'bg-zinc-500', 'bg-red-500', 'bg-orange-500',
  'bg-amber-500', 'bg-lime-600', 'bg-teal-500', 'bg-cyan-600',
  'bg-sky-500', 'bg-violet-500', 'bg-rose-500', 'bg-indigo-500',
];

function colorForName(name: string): string {
  let hash = 0;
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) & 0xffffffff;
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map(w => w[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function PlayerAvatar({ name, photoUrl }: { name: string; photoUrl: string | null }) {
  return (
    <Avatar className="size-8 rounded-full">
      {photoUrl && <AvatarImage src={photoUrl} alt={name} />}
      <AvatarFallback className={`text-white text-xs font-medium ${colorForName(name)}`}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
