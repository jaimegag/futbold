import type { ReactNode } from 'react';

/**
 * The maroon-underlined h1 class string (D-01/D-03/D-11). Exported so pages that render
 * their own heading (e.g. TournamentDetailPage, whose title sits beside a format badge)
 * reuse this one definition instead of retyping the value.
 */
export const PAGE_TITLE_CLASS =
  'text-2xl font-bold inline-block border-b-[3px] border-[#8b1c1c] pb-1';

export interface PageShellProps {
  /** Rendered as the maroon-underlined <h1>. Omit on pages that render their own heading. */
  title?: string;
  /** Muted line under the title (e.g. "12 active players"). */
  subtitle?: ReactNode;
  /** Right-aligned slot in the title row (e.g. the "Add player" button). */
  actions?: ReactNode;
  /**
   * Literal Tailwind max-width class (e.g. "max-w-6xl"). Default 'max-w-5xl'. D-05: never
   * narrower than today. Must be a literal string, not composed via `cn()`/twMerge — this
   * component intentionally does NOT run the max-width through `cn()` so Tailwind's source
   * scanner still sees the class and a caller's value is never silently collapsed.
   */
  maxWidth?: string;
  children?: ReactNode;
}

export function PageShell({ title, subtitle, actions, maxWidth = 'max-w-5xl', children }: PageShellProps) {
  const showTitleRow = title !== undefined || actions !== undefined;

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6">
      <div className={`${maxWidth} mx-auto space-y-4`}>
        {showTitleRow && (
          <div className="flex items-center justify-between">
            <div>
              {title !== undefined && <h1 className={PAGE_TITLE_CLASS}>{title}</h1>}
              {subtitle !== undefined && (
                <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
              )}
            </div>
            {actions}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
