import type { ComponentProps } from 'react';
import { Link } from 'react-router-dom';
import { PlayerAvatar } from './PlayerAvatar';

// ROST-13..16 / D-01..D-06: a pointer-only duplicate of the name link. It is hidden from
// assistive technology and skipped by Tab, so the name stays the one link per player. It wraps
// PlayerAvatar without changing it. Hover only shifts the existing ring's colour to brand
// maroon (no size or position change) and is not shared with the name link. align-middle stops
// a photo avatar's baseline from adding height to a table cell. ROST-17 (D-13): an invisible,
// absolutely positioned 44px box centred on the avatar widens the pointer target without adding
// to layout. Deactivated rows render no anchor, so they get no extension. The box paints above
// later non-positioned siblings and overhangs the avatar by up to 4px, so every call site must
// leave at least 4px of clearance around the avatar (PlayerTable's gap-2.5 does).
export function PlayerAvatarLink(props: ComponentProps<typeof PlayerAvatar>) {
  return (
    <Link
      to={`/players/${props.id}`}
      aria-hidden="true"
      tabIndex={-1}
      className="relative inline-flex shrink-0 rounded-full align-middle cursor-pointer hover:[&_[data-slot=avatar]]:ring-[#8b1c1c] [&_[data-slot=avatar]]:transition-[box-shadow] [&_[data-slot=avatar]]:duration-150 [&_[data-slot=avatar]]:ease-out motion-reduce:[&_[data-slot=avatar]]:transition-none before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2"
    >
      <PlayerAvatar {...props} />
    </Link>
  );
}
