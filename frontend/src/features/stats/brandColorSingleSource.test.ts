import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// STAT-13: the maroon brand accent (#8b1c1c / #fdecec) has exactly one definition —
// frontend/src/components/ui/brand-table.tsx (BRAND_TABLE_HEADER_CLASS,
// BRAND_ACCENT_TEXT_CLASS, BRAND_ACCENT_ACTIVE_CLASS). Stats components must reach it only
// by import, never by re-embedding the literal. Verified once by grep in 90-VERIFICATION.md
// truth 8 and never again — this makes the property durable.
//
// Scope is deliberately narrow to frontend/src/features/stats/ ONLY. The literal legitimately
// appears elsewhere in the app (PlayerTradingCard.tsx, MatchScoreboard.tsx, PageShell.tsx,
// PlayerTable.tsx/TournamentTable.tsx comments) — a repo-wide assertion would be wrong and
// would fail. .test.tsx files are excluded from the scan so this suite's own expected-value
// strings (and any sibling test asserting against the literal) never trip it.
const STATS_DIR = dirname(fileURLToPath(import.meta.url));

const FORBIDDEN_LITERALS = ['8b1c1c', 'fdecec'];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => entry.name)
    .filter(name => /\.(ts|tsx)$/.test(name) && !name.endsWith('.test.ts') && !name.endsWith('.test.tsx'));
}

describe('stats feature brand-color single source (STAT-13)', () => {
  it('contains none of the maroon accent hex literals outside brand-table.tsx (STAT-13)', () => {
    const files = sourceFiles(STATS_DIR);
    expect(files.length).toBeGreaterThan(0); // sanity: the scan actually found stats source files

    const offenders: string[] = [];
    for (const file of files) {
      const contents = readFileSync(join(STATS_DIR, file), 'utf8');
      for (const literal of FORBIDDEN_LITERALS) {
        if (contents.toLowerCase().includes(literal)) {
          offenders.push(`${file} contains '${literal}'`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
