import type { ComponentProps } from 'react';
import { Link } from 'react-router-dom';
import { PlayerAvatar } from './PlayerAvatar';

// ROST-13..16 / D-01..D-06: a pointer-only duplicate of the name link. It is hidden from
// assistive technology and skipped by Tab, so the name stays the one link per player. It wraps
// PlayerAvatar without changing it. Hover only shifts the existing ring's colour to brand
// maroon (no size or position change) and is not shared with the name link. align-middle stops
// a photo avatar's baseline from adding height to a table cell.
export function PlayerAvatarLink(props: ComponentProps<typeof PlayerAvatar>) {
  return (
    <Link
      to={`/players/${props.id}`}
      aria-hidden="true"
      tabIndex={-1}
      className="inline-flex shrink-0 rounded-full align-middle cursor-pointer hover:[&_[data-slot=avatar]]:ring-[#8b1c1c] [&_[data-slot=avatar]]:transition-[box-shadow] [&_[data-slot=avatar]]:duration-150 [&_[data-slot=avatar]]:ease-out motion-reduce:[&_[data-slot=avatar]]:transition-none"
    >
      <PlayerAvatar {...props} />
    </Link>
  );
}
