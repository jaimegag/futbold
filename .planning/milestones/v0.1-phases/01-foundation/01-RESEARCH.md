# Phase 1: Foundation - Research

**Researched:** 2026-02-27
**Domain:** Spring Boot 3 REST API + React 19 SPA + PostgreSQL — Roster CRUD with full-schema design
**Confidence:** HIGH (core patterns), MEDIUM (positions storage strategy, photo storage approach)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Roster Display**
- Table layout (not cards) — rows with columns for easy scanning of large squads
- Columns: photo thumbnail, jersey number, name, position badges
- Default sort: by jersey number ascending
- Deactivated players shown inline with a visual indicator (greyed out row or badge) — always visible, not hidden
- Row actions: Edit, Deactivate, View stats (quick link to that player's stats page)

**Position Handling**
- Players can have multiple positions (e.g. CB and LB)
- Predefined list of standard soccer positions (GK, CB, LB, RB, CDM, CM, CAM, LW, RW, ST) with option to add custom positions
- No primary position distinction — all positions are equal
- Positions displayed as badges/tags in the roster table
- Position badges are color-coded by position group: GK=yellow, defenders=blue, midfielders=green, forwards=red

**Photo Handling**
- Fallback when no photo: initials avatar — colored circle with player's initials (e.g. "JG")
- Photo upload only available inside the add/edit player form (not quick-click from table)
- Photos displayed as circles (consistent with initials avatar fallback)

### Claude's Discretion
- Exact color values for position badge groups
- Initials avatar background color assignment (random from palette, or consistent per player)
- Form layout and field ordering within add/edit player form
- Error states and validation messages

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ROST-01 | Manager can add a player to the roster with name, jersey number, and position(s) | Spring Data JPA Player entity + POST /api/players endpoint + shadcn Form + react-hook-form + Zod |
| ROST-02 | Manager can edit a player's profile details | PUT /api/players/{id} endpoint + same form reused in edit mode + TanStack Query useMutation + invalidateQueries |
| ROST-03 | Manager can deactivate a player (removed from active roster without deleting history) | `active` boolean column on Player; PATCH /api/players/{id}/deactivate — soft delete pattern |
| ROST-04 | Manager can upload a photo for each player | Spring Boot MultipartFile endpoint + local filesystem storage (MVP); photoUrl column on Player; shadcn Avatar with AvatarFallback for initials |
</phase_requirements>

---

## Summary

Phase 1 builds two things simultaneously: the complete database schema for all five phases, and the working roster CRUD UI. The schema must be designed now — in full, for all features — because retrofitting it is expensive. This means creating the Player, Tournament, Match, MatchSquad, PlayerMatchStat, MatchEvent, and PlayerAccessToken tables in this phase even though most will be empty until later phases.

The roster CRUD is the first user-facing feature and establishes the UI pattern every later phase will follow: a Spring Boot REST controller backed by Spring Data JPA, consumed by a React component using TanStack Query for data fetching and useMutation for writes. The form uses react-hook-form + Zod for validation, rendered with shadcn/ui Form components. The table uses shadcn DataTable (TanStack Table under the hood) with custom cell renderers for avatars and position badges.

The one unresolved decision from STATE.md is the DB access layer: JPA vs jOOQ. For this phase, **Spring Data JPA is the correct choice**. This phase is CRUD-heavy with straightforward queries (find all players, find by id, save, deactivate). jOOQ's advantages appear in complex joins and aggregate queries — those arrive in Phase 3 (standings) and Phase 5 (stats). Using JPA now doesn't prevent using jOOQ later for complex queries; the two can coexist.

**Primary recommendation:** Use Spring Data JPA for this phase. Use Flyway for schema migrations. Store player photos on the local filesystem (MVP) with a `photoUrl` column on the Player entity. Use a `player_positions` junction table (not a PostgreSQL array) for positions — cleaner JPA mapping, better queryability, and no custom Hibernate type needed.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Spring Boot | 3.x | REST API framework | Java LTS ecosystem standard; auto-configures everything |
| Spring Data JPA | 3.x (bundled) | DB access layer | Standard CRUD repositories; fits this phase's simple queries |
| Flyway | 9.x+ (Spring Boot managed) | Schema migrations | SQL-first, developer-friendly, auto-runs on startup; simpler than Liquibase for this project size |
| PostgreSQL | 16+ | Database | Relational model fits all entities; strong for aggregate queries in later phases |
| Java | 21 (LTS) | Language | Spring Boot 3.x requires 17+; 21 preferred for virtual threads |
| React | 19.x | UI library | Largest ecosystem; component model fits tables/forms |
| Vite | 6.x | Build tool | Fast HMR; standard for React SPAs in 2025/26 |
| TypeScript | 5.x | Language | Type-safe API contracts between React and Spring Boot REST |
| TanStack Query | v5.x | Server state | Data fetching, caching, mutation handling; no Redux needed |
| react-hook-form | 7.x | Form state | Performance-optimized (no re-render on every keystroke); official shadcn recommendation |
| Zod | 3.x | Schema validation | TypeScript-first; drives both types and validation from one schema |
| shadcn/ui | latest (Tailwind v4) | UI components | Table, Avatar, Badge, Form, Dialog — all needed in this phase |
| Tailwind CSS | v4.x | Styling | Utility-first; ships with shadcn/ui; v4 supported and confirmed compatible with React 19 |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @hookform/resolvers | 3.x | Zod + RHF bridge | Always pair with react-hook-form + Zod |
| @tanstack/react-table | 8.x (bundled with shadcn DataTable) | Table state management | shadcn DataTable uses this under the hood |
| lucide-react | latest | Icons | Standard icon set for shadcn/ui components |
| date-fns | 3.x | Date formatting | Match dates in later phases; install now |
| Docker Compose | — | Local Postgres | Run Postgres locally for development |
| Testcontainers | 1.x | Integration tests | Real Postgres in JUnit 5 tests |
| JUnit 5 | 5.x (bundled) | Backend unit tests | Standard Spring Boot test framework |
| Vitest | 2.x | Frontend unit tests | Vite-native, fast |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Spring Data JPA | jOOQ | jOOQ wins for complex queries (standings, stats) — use in Phase 3+ if needed; JPA is sufficient for Phase 1 CRUD |
| Flyway | Liquibase | Liquibase adds XML/YAML changelogs + rollback; overkill for this project; Flyway's plain SQL is easier to review |
| Local filesystem (photos) | S3/object storage | S3 is correct for production; local filesystem is acceptable for MVP; design `photoUrl` as a generic URL so swapping storage is transparent to the API consumer |
| PostgreSQL `text[]` array | `player_positions` junction table | Array requires custom Hibernate type (Hypersistence Utils); junction table maps cleanly with `@ElementCollection` or `@ManyToMany` to a position enum |

**Installation:**
```bash
# Backend — Spring Initializr (start.spring.io)
# Dependencies: Spring Web, Spring Data JPA, PostgreSQL Driver, Spring Validation, Flyway Migration, Spring Boot DevTools

# Frontend
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npx shadcn@latest init
# Choose: new-york style, Tailwind v4, yes TypeScript
npm install @tanstack/react-query @tanstack/react-table
npm install react-router-dom
npm install react-hook-form zod @hookform/resolvers
npm install date-fns
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

---

## Architecture Patterns

### Recommended Project Structure

**Backend:**
```
src/main/java/com/futbold/
├── player/
│   ├── Player.java              # JPA entity
│   ├── Position.java            # Enum: GK, CB, LB, RB, CDM, CM, CAM, LW, RW, ST
│   ├── PlayerRepository.java    # JpaRepository<Player, Long>
│   ├── PlayerService.java       # Business logic; photo handling
│   ├── PlayerController.java    # REST endpoints
│   ├── PlayerDto.java           # Request/response DTOs
│   └── PlayerMapper.java        # Entity <-> DTO
├── tournament/                  # Stub entities only in Phase 1
├── match/                       # Stub entities only in Phase 1
├── stat/                        # Stub entities only in Phase 1
└── token/                       # Stub entities only in Phase 1

src/main/resources/
├── db/migration/
│   └── V1__create_full_schema.sql   # ALL tables for all phases
├── application.yml
└── application-local.yml

src/test/java/com/futbold/
└── player/
    ├── PlayerServiceTest.java
    └── PlayerControllerIT.java   # Integration test with Testcontainers
```

**Frontend:**
```
src/
├── api/
│   └── players.ts               # fetch functions for /api/players
├── components/
│   └── ui/                      # shadcn auto-generated components
├── features/
│   └── roster/
│       ├── RosterPage.tsx        # Top-level page with DataTable
│       ├── PlayerTable.tsx       # shadcn DataTable + columns definition
│       ├── PlayerForm.tsx        # Add/Edit form (Dialog + react-hook-form)
│       ├── PositionBadge.tsx     # Color-coded badge by position group
│       ├── PlayerAvatar.tsx      # AvatarImage + AvatarFallback (initials)
│       ├── columns.tsx           # TanStack column definitions
│       └── usePlayerMutations.ts # useMutation hooks for add/edit/deactivate/photo
├── lib/
│   └── queryClient.ts           # TanStack QueryClient config
└── App.tsx
```

### Pattern 1: Player Entity with Positions as ElementCollection

**What:** Store player positions as a collection of enum strings in a separate table, mapped via JPA `@ElementCollection`. Avoids custom Hibernate types needed for PostgreSQL arrays.

**When to use:** When a player has 1-N values from a fixed enum, query patterns are simple (fetch all positions per player), and you don't need to query "all players at position X" with complex filtering.

```java
// Source: Spring Data JPA docs + Baeldung JPA ElementCollection
@Entity
@Table(name = "players")
public class Player {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "jersey_number", nullable = false, unique = true)
    private Integer jerseyNumber;

    @ElementCollection
    @CollectionTable(
        name = "player_positions",
        joinColumns = @JoinColumn(name = "player_id")
    )
    @Column(name = "position")
    @Enumerated(EnumType.STRING)   // Store as "GK", "CB" etc — not ordinal
    private Set<Position> positions = new HashSet<>();

    @Column(name = "photo_url")
    private String photoUrl;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
```

**Critical:** Use `@Enumerated(EnumType.STRING)` — never use `EnumType.ORDINAL`. Ordinal values break if enum constants are reordered.

### Pattern 2: REST Controller for Player CRUD

**What:** Standard Spring Boot 3 REST controller using `@RestController`, method-level mapping annotations, and `ResponseEntity` for HTTP status control.

```java
// Source: Spring Boot official guide + Baeldung @RestController
@RestController
@RequestMapping("/api/players")
@RequiredArgsConstructor
public class PlayerController {

    private final PlayerService playerService;

    @GetMapping
    public List<PlayerDto> getAll() {
        return playerService.findAll();
    }

    @PostMapping
    public ResponseEntity<PlayerDto> create(@Valid @RequestBody CreatePlayerDto dto) {
        PlayerDto created = playerService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public PlayerDto update(@PathVariable Long id, @Valid @RequestBody UpdatePlayerDto dto) {
        return playerService.update(id, dto);
    }

    @PatchMapping("/{id}/deactivate")
    public PlayerDto deactivate(@PathVariable Long id) {
        return playerService.deactivate(id);
    }

    @PostMapping("/{id}/photo")
    public PlayerDto uploadPhoto(@PathVariable Long id,
                                  @RequestParam("file") MultipartFile file) {
        return playerService.uploadPhoto(id, file);
    }
}
```

### Pattern 3: TanStack Query v5 — Fetch + Mutate

**What:** `useQuery` for reading player list; `useMutation` with `queryClient.invalidateQueries` on success to keep the table fresh.

```typescript
// Source: TanStack Query v5 official docs
const queryClient = useQueryClient();

// READ
const { data: players, isLoading } = useQuery({
  queryKey: ['players'],
  queryFn: () => fetch('/api/players').then(r => r.json()),
});

// CREATE
const createPlayer = useMutation({
  mutationFn: (dto: CreatePlayerDto) =>
    fetch('/api/players', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then(r => r.json()),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['players'] });
  },
});

// DEACTIVATE
const deactivate = useMutation({
  mutationFn: (id: number) =>
    fetch(`/api/players/${id}/deactivate`, { method: 'PATCH' }).then(r => r.json()),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['players'] });
  },
});
```

### Pattern 4: shadcn Form + react-hook-form + Zod

**What:** Define a Zod schema, wire it to `useForm` with `zodResolver`, render with shadcn `FormField` / `FormControl` / `FormMessage`.

```typescript
// Source: shadcn/ui docs — Form component
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormField, FormControl, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const POSITIONS = ['GK','CB','LB','RB','CDM','CM','CAM','LW','RW','ST'] as const;

const playerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  jerseyNumber: z.number().int().min(1).max(99),
  positions: z.array(z.enum(POSITIONS)).min(1, 'Select at least one position'),
});

type PlayerFormValues = z.infer<typeof playerSchema>;

export function PlayerForm({ onSubmit }: { onSubmit: (v: PlayerFormValues) => void }) {
  const form = useForm<PlayerFormValues>({
    resolver: zodResolver(playerSchema),
    defaultValues: { name: '', jerseyNumber: undefined, positions: [] },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl><Input {...field} /></FormControl>
              <FormMessage />  {/* auto-shows Zod error */}
            </FormItem>
          )}
        />
        {/* jerseyNumber and positions fields follow same pattern */}
      </form>
    </Form>
  );
}
```

### Pattern 5: shadcn DataTable with Custom Cell Renderers

**What:** Column definition with `cell` prop for custom rendering — Avatar for photo, Badge for positions.

```typescript
// Source: shadcn/ui DataTable docs + TanStack Table ColumnDef API
import { ColumnDef } from '@tanstack/react-table';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Player } from '@/types';

export const columns: ColumnDef<Player>[] = [
  {
    accessorKey: 'photo',
    header: '',
    cell: ({ row }) => {
      const player = row.original;
      const initials = player.name.split(' ').map(n => n[0]).join('').toUpperCase();
      return (
        <Avatar className="size-8 rounded-full">
          <AvatarImage src={player.photoUrl ?? ''} alt={player.name} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      );
    },
  },
  {
    accessorKey: 'jerseyNumber',
    header: '#',
    // default sort ascending — set in initial table state
  },
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => (
      <span className={row.original.active ? '' : 'opacity-50 line-through'}>
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: 'positions',
    header: 'Positions',
    cell: ({ row }) => (
      <div className="flex gap-1 flex-wrap">
        {row.original.positions.map(pos => (
          <PositionBadge key={pos} position={pos} />
        ))}
      </div>
    ),
  },
];
```

### Pattern 6: Flyway Schema Migration — Full Schema in V1

**What:** Single Flyway migration that creates ALL tables required by all 5 phases. Named `V1__create_schema.sql`, placed in `src/main/resources/db/migration/`.

**Critical rule:** Never modify an applied migration. Add new files (`V2__...`, `V3__...`) for changes.

```sql
-- src/main/resources/db/migration/V1__create_schema.sql
-- Source: Flyway naming convention docs

-- Players
CREATE TABLE players (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    jersey_number INT NOT NULL UNIQUE,
    photo_url   VARCHAR(500),
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE player_positions (
    player_id   BIGINT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    position    VARCHAR(10) NOT NULL,
    PRIMARY KEY (player_id, position)
);

-- Tournaments
CREATE TABLE tournaments (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    format      VARCHAR(10) NOT NULL CHECK (format IN ('LEAGUE', 'CUP')),
    season      VARCHAR(50),
    start_date  DATE,
    end_date    DATE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Matches
CREATE TABLE matches (
    id             BIGSERIAL PRIMARY KEY,
    tournament_id  BIGINT NOT NULL REFERENCES tournaments(id),
    match_date     DATE NOT NULL,
    opponent       VARCHAR(200) NOT NULL,
    venue          VARCHAR(200),
    home_away      VARCHAR(4) CHECK (home_away IN ('HOME', 'AWAY')),
    status         VARCHAR(15) NOT NULL DEFAULT 'SCHEDULED'
                   CHECK (status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED')),
    goals_for      INT,
    goals_against  INT,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Match Squads (who was selected per match)
CREATE TABLE match_squads (
    match_id   BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id  BIGINT NOT NULL REFERENCES players(id),
    PRIMARY KEY (match_id, player_id)
);

-- Player Match Stats
CREATE TABLE player_match_stats (
    id              BIGSERIAL PRIMARY KEY,
    match_id        BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id       BIGINT NOT NULL REFERENCES players(id),
    goals           INT NOT NULL DEFAULT 0,
    assists         INT NOT NULL DEFAULT 0,
    minutes_played  INT NOT NULL DEFAULT 0,
    source          VARCHAR(15) NOT NULL DEFAULT 'MANUAL'
                    CHECK (source IN ('CSV_IMPORT', 'MANUAL')),
    UNIQUE (match_id, player_id)
);

-- Minutes Per Position (within a match)
CREATE TABLE player_match_position_minutes (
    stat_id     BIGINT NOT NULL REFERENCES player_match_stats(id) ON DELETE CASCADE,
    position    VARCHAR(10) NOT NULL,
    minutes     INT NOT NULL DEFAULT 0,
    PRIMARY KEY (stat_id, position)
);

-- Match Events (goals, cards, subs)
CREATE TABLE match_events (
    id          BIGSERIAL PRIMARY KEY,
    match_id    BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id   BIGINT REFERENCES players(id),   -- nullable (own goals etc.)
    event_type  VARCHAR(20) NOT NULL
                CHECK (event_type IN ('GOAL','ASSIST','YELLOW_CARD','RED_CARD',
                                       'SUBSTITUTION_IN','SUBSTITUTION_OUT')),
    minute      INT,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Player Access Tokens (read-only player links)
CREATE TABLE player_access_tokens (
    id          BIGSERIAL PRIMARY KEY,
    player_id   BIGINT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    token       UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    expires_at  TIMESTAMP NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_player_match_stats_match ON player_match_stats(match_id);
CREATE INDEX idx_player_match_stats_player ON player_match_stats(player_id);
CREATE INDEX idx_match_events_match ON match_events(match_id);
CREATE INDEX idx_player_access_tokens_token ON player_access_tokens(token);
CREATE INDEX idx_matches_tournament ON matches(tournament_id);
```

### Pattern 7: Photo Upload — Local Filesystem (MVP)

**What:** Accept `MultipartFile`, validate type/size, write to configured upload directory, store relative URL in `photoUrl` column. Expose photos via `/api/files/{filename}` static resource handler.

```java
// Source: Spring Boot official guide — uploading files
@Service
@RequiredArgsConstructor
public class PlayerService {

    @Value("${app.upload.dir:uploads/photos}")
    private String uploadDir;

    public PlayerDto uploadPhoto(Long playerId, MultipartFile file) {
        // Validate
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("File must be an image");
        }
        if (file.getSize() > 5 * 1024 * 1024) {  // 5MB limit
            throw new IllegalArgumentException("Image must be under 5MB");
        }

        // Generate unique filename
        String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String filename = playerId + "_" + UUID.randomUUID() + "." + extension;

        // Write to disk
        Path target = Paths.get(uploadDir).resolve(filename);
        Files.createDirectories(target.getParent());
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

        // Persist URL
        Player player = playerRepository.findById(playerId).orElseThrow();
        player.setPhotoUrl("/api/files/photos/" + filename);
        return toDto(playerRepository.save(player));
    }
}
```

**application.yml:**
```yaml
spring:
  servlet:
    multipart:
      max-file-size: 5MB
      max-request-size: 10MB

app:
  upload:
    dir: uploads/photos
```

### Anti-Patterns to Avoid

- **Using `EnumType.ORDINAL` for positions:** If enum constants are reordered later, all stored values become wrong. Always use `EnumType.STRING`.
- **Storing positions in a PostgreSQL `text[]` array column with JPA:** Requires Hypersistence Utils custom type mapping, non-standard, makes JPA queries awkward. Use `@ElementCollection` with a junction table instead.
- **Putting all schema in `application.yml` `spring.jpa.hibernate.ddl-auto: create`:** Never use DDL auto-generation in production. Use Flyway migrations from day one.
- **Designing the schema only for Phase 1:** The entire schema must be created in V1 migration — even tables not used until Phase 3, 4, 5. Retrofitting foreign keys and constraints after data exists is painful.
- **Storing photos in the database as BLOB/bytea:** Performance problem at scale and makes backups huge. Always filesystem or object storage with a URL reference in the DB.
- **Deleting deactivated players:** Use the `active` boolean soft-delete. All historical stats reference `player_id` — hard deleting breaks referential integrity on `player_match_stats`, `match_squads`, `match_events`.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Form validation | Custom validation functions | Zod schema + zodResolver | Zod generates TypeScript types automatically; handles async validation; edge cases in nested validation are well-solved |
| Data table sorting/pagination | Manual array sort + page slice | shadcn DataTable (TanStack Table) | Column sorting, virtualization, accessibility, keyboard nav — all solved |
| Avatar with image fallback | Custom `<img>` with `onError` handler | shadcn `Avatar` + `AvatarFallback` | Handles race conditions in image loading; accessible |
| DB schema migrations | Managed via `ddl-auto` | Flyway | Version-controlled, checksummed, applied once, auditable — `ddl-auto` is destructive |
| File type validation | MIME type string comparison | Validate `contentType.startsWith("image/")` + extension whitelist | Content-type can be spoofed — add server-side validation; Spring's `MultipartFile` doesn't do this for you |
| Query cache invalidation | Manual boolean flags | TanStack Query `queryClient.invalidateQueries` | Handles stale-while-revalidate, background refetch, deduplication automatically |

**Key insight:** The DB schema is the most permanent artifact of this phase. Don't hand-roll it without Flyway — the `ddl-auto` escape hatch is a trap that causes production data loss.

---

## Common Pitfalls

### Pitfall 1: Schema Designed Only for Phase 1

**What goes wrong:** You build a Player table and nothing else. When Phase 2 arrives, adding `tournament_id` FK to an existing `matches` table that already has data requires carefully ordered migrations. When Phase 5 arrives, `source` column on `player_match_stats` needs a default for existing rows.

**Why it happens:** Iterative thinking — "build what you need now."

**How to avoid:** Write the complete schema (all 7 tables) in `V1__create_schema.sql`. Tables that aren't used yet (tournaments, matches, etc.) are empty but structurally correct.

**Warning signs:** Planning to "add the stats table in Phase 3."

### Pitfall 2: `EnumType.ORDINAL` for Position

**What goes wrong:** Positions stored as integers (0, 1, 2...). Someone adds `DM` between `CDM` and `CM` in the Java enum. All positions stored as integers above `DM` in the DB are now pointing to the wrong position.

**Why it happens:** JPA's default is `ORDINAL`.

**How to avoid:** Explicitly annotate every enum column with `@Enumerated(EnumType.STRING)`. Code review checklist item.

**Warning signs:** Seeing `position = 3` in your database instead of `position = 'CM'`.

### Pitfall 3: Jersey Number Uniqueness Not Enforced at DB Level

**What goes wrong:** Two players get jersey #9. The JPA `unique = true` on `@Column` generates a unique constraint if using `ddl-auto`, but with Flyway you must add `UNIQUE` explicitly in the SQL.

**Why it happens:** Relying on `@Column(unique = true)` to create constraints when using Flyway migrations.

**How to avoid:** Add `UNIQUE` to `jersey_number` in V1 SQL. Add application-level validation as well (catch `DataIntegrityViolationException` and return a user-friendly error message).

**Warning signs:** `DataIntegrityViolationException` surfacing as a 500 error to the frontend.

### Pitfall 4: Photo Upload Path Traversal / Content-Type Spoofing

**What goes wrong:** Attacker uploads `../../application.yml` renamed as `photo.jpg`. Or uploads a PHP script with `Content-Type: image/jpeg`.

**Why it happens:** Trusting `file.getOriginalFilename()` or `file.getContentType()` directly.

**How to avoid:** (1) Never use `file.getOriginalFilename()` for the stored path — generate a UUID filename. (2) Validate MIME type server-side AND check the file header (magic bytes) for critical security contexts. For an MVP manager-only app, UUID filename + content-type check is sufficient. (3) Store photos outside the web root or use a controlled `/api/files/` endpoint.

**Warning signs:** `photoUrl` values containing `..` in any form.

### Pitfall 5: TanStack Query Cache Not Invalidated After Mutation

**What goes wrong:** Manager adds a player, form closes, but the table still shows the old list because the cache hasn't been refreshed.

**Why it happens:** Calling `mutationFn` directly without setting up `onSuccess: () => queryClient.invalidateQueries(...)`.

**How to avoid:** Always pair `useMutation` with `onSuccess` invalidation. Use the same `queryKey` (`['players']`) in both `useQuery` and `invalidateQueries`.

**Warning signs:** UI not updating after successful POST/PUT/PATCH responses from the API.

### Pitfall 6: Deactivated Players Hidden Instead of Greyed Out

**What goes wrong:** Filtering `active = true` in the GET /api/players query means historical match stats reference player IDs that no longer appear in any roster list. Manager loses context ("wait, who was player 12?").

**Why it happens:** Conflating "not on active roster" with "doesn't exist."

**How to avoid:** Return ALL players from GET /api/players (active and inactive). Let the frontend sort active players to the top, grey out inactive rows. If needed, add `?activeOnly=true` query param for Squad Selector (Phase 2) but never make the default filter.

**Warning signs:** Match squad selection in Phase 2 referencing a player ID that doesn't appear in the roster list.

---

## Code Examples

Verified patterns from official sources:

### Spring Boot application.yml (local dev)
```yaml
# Source: Spring Boot 3 docs
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/futbold
    username: futbold
    password: futbold
  jpa:
    hibernate:
      ddl-auto: validate          # Validate against Flyway schema; NEVER create or update
    show-sql: false
    open-in-view: false           # Disable OSIV — prevents lazy loading surprises in controllers
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: false    # false for a fresh DB

server:
  port: 8080

app:
  upload:
    dir: uploads/photos
```

### PlayerRepository (Spring Data JPA)
```java
// Source: Spring Data JPA docs
@Repository
public interface PlayerRepository extends JpaRepository<Player, Long> {

    // Returns ALL players (active and inactive) for roster display
    List<Player> findAllByOrderByJerseyNumberAsc();

    // Returns only active players for squad selection (Phase 2)
    List<Player> findByActiveTrueOrderByJerseyNumberAsc();

    Optional<Player> findByJerseyNumber(Integer jerseyNumber);
}
```

### Frontend API function (TypeScript)
```typescript
// src/api/players.ts
export interface Player {
  id: number;
  name: string;
  jerseyNumber: number;
  positions: string[];
  photoUrl: string | null;
  active: boolean;
}

export interface CreatePlayerDto {
  name: string;
  jerseyNumber: number;
  positions: string[];
}

const BASE = '/api';

export const playersApi = {
  getAll: (): Promise<Player[]> =>
    fetch(`${BASE}/players`).then(r => {
      if (!r.ok) throw new Error('Failed to fetch players');
      return r.json();
    }),

  create: (dto: CreatePlayerDto): Promise<Player> =>
    fetch(`${BASE}/players`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then(r => {
      if (!r.ok) throw new Error('Failed to create player');
      return r.json();
    }),

  update: (id: number, dto: Partial<CreatePlayerDto>): Promise<Player> =>
    fetch(`${BASE}/players/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then(r => r.json()),

  deactivate: (id: number): Promise<Player> =>
    fetch(`${BASE}/players/${id}/deactivate`, { method: 'PATCH' }).then(r => r.json()),

  uploadPhoto: (id: number, file: File): Promise<Player> => {
    const form = new FormData();
    form.append('file', file);
    return fetch(`${BASE}/players/${id}/photo`, { method: 'POST', body: form }).then(r => r.json());
  },
};
```

### PositionBadge component (color-coded by group)
```typescript
// src/features/roster/PositionBadge.tsx
// Source: shadcn Badge docs; color groups from CONTEXT.md decisions
import { Badge } from '@/components/ui/badge';

const POSITION_GROUP: Record<string, 'gk' | 'def' | 'mid' | 'fwd'> = {
  GK: 'gk',
  CB: 'def', LB: 'def', RB: 'def',
  CDM: 'mid', CM: 'mid', CAM: 'mid',
  LW: 'fwd', RW: 'fwd', ST: 'fwd',
};

const GROUP_CLASSES: Record<string, string> = {
  gk:  'bg-yellow-100 text-yellow-800 border-yellow-200',
  def: 'bg-blue-100 text-blue-800 border-blue-200',
  mid: 'bg-green-100 text-green-800 border-green-200',
  fwd: 'bg-red-100 text-red-800 border-red-200',
};

export function PositionBadge({ position }: { position: string }) {
  const group = POSITION_GROUP[position] ?? 'mid';  // default for custom positions
  return (
    <Badge variant="outline" className={GROUP_CLASSES[group]}>
      {position}
    </Badge>
  );
}
```

### PlayerAvatar component
```typescript
// src/features/roster/PlayerAvatar.tsx
// Source: shadcn Avatar docs
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

// Deterministic color from player name — consistent per player (not random each render)
const PALETTE = [
  'bg-slate-500', 'bg-zinc-500', 'bg-stone-500', 'bg-red-500',
  'bg-orange-500', 'bg-amber-500', 'bg-lime-500', 'bg-teal-500',
  'bg-cyan-500', 'bg-sky-500', 'bg-violet-500', 'bg-rose-500',
];

function colorForName(name: string): string {
  let hash = 0;
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) & 0xffffffff;
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

function initials(name: string): string {
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export function PlayerAvatar({ name, photoUrl }: { name: string; photoUrl: string | null }) {
  return (
    <Avatar className="size-8 rounded-full">
      {photoUrl && <AvatarImage src={photoUrl} alt={name} />}
      <AvatarFallback className={`text-white text-xs ${colorForName(name)}`}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `spring.jpa.hibernate.ddl-auto: create` | Flyway SQL migrations | Spring Boot 3 era | DDL-auto is dev-only; Flyway is required for production-grade schema management |
| `EnumType.ORDINAL` | `EnumType.STRING` | Hibernate 6 best practice | Prevents data corruption on enum reordering |
| `CommonsMultipartResolver` (Apache) | `StandardServletMultipartResolver` (built-in) | Spring 6 / Spring Boot 3 | CommonsMultipartResolver was removed in Spring Framework 6 — don't reference it |
| `React.forwardRef` in shadcn | Regular function components with `data-slot` | shadcn Tailwind v4 update (Feb 2025) | shadcn v4 components no longer use forwardRef; update awareness needed |
| Tailwind `config.js` + `tailwind.config.ts` | CSS-first `@theme` directive | Tailwind v4 (2025) | No config file needed; all theme tokens in CSS |
| `tailwindcss-animate` | `tw-animate-css` | shadcn March 2025 deprecation | Use `tw-animate-css` package for animations |
| `Create React App` | Vite | CRA deprecated 2023 | Never use CRA — Vite is the universal replacement |

**Deprecated/outdated:**
- `CommonsMultipartResolver`: Removed in Spring Framework 6. Spring Boot 3 uses servlet container multipart by default.
- `Spring Boot 2.x`: EOL. Spring Boot 3.x is required for Java 21 support.
- `moment.js`: Deprecated. Use `date-fns` or `Temporal` API.
- `tailwindcss-animate`: Deprecated by shadcn in March 2025. Use `tw-animate-css`.

---

## Open Questions

1. **Photo storage for production**
   - What we know: Local filesystem is acceptable for MVP (single server, small team)
   - What's unclear: When does the user want to deploy, and on what platform?
   - Recommendation: Build with local filesystem now. Design `photoUrl` as a generic URL field — swapping to S3 or Cloudflare R2 in the future only requires changing `PlayerService.uploadPhoto()`, not the schema or API contract.

2. **Custom positions beyond the predefined 10**
   - What we know: CONTEXT.md allows custom positions ("with option to add custom positions")
   - What's unclear: Where are custom positions defined? Per-player string? Or a team-level `positions` table?
   - Recommendation: The simplest approach is to allow `position` in `player_positions` to be any `VARCHAR(10)` string — not constrained to a DB enum. Validate against the predefined list on the frontend; allow arbitrary strings through for custom positions. This avoids a separate `custom_positions` table.

3. **Jersey number uniqueness scope**
   - What we know: Jersey numbers should be unique (DB UNIQUE constraint in V1 migration)
   - What's unclear: Should deactivated players still hold their jersey number? (Is jersey #7 freed when a player is deactivated, or does the new player have to use a different number?)
   - Recommendation: Keep the UNIQUE constraint across all players (active and inactive). A jersey number "belongs" to a player permanently in the record. Manager can edit the deactivated player's jersey number if they need to reuse it.

4. **Vite proxy config for local development**
   - What we know: Frontend (port 5173) and backend (port 8080) run separately in dev
   - What's unclear: No existing `vite.config.ts` in project yet
   - Recommendation: Configure a dev proxy in `vite.config.ts` to forward `/api/*` requests to `localhost:8080`. This avoids CORS issues in development without needing Spring CORS config. In production, deploy behind a reverse proxy (nginx) with same-origin routing.

---

## Sources

### Primary (HIGH confidence)
- [shadcn/ui Tailwind v4 docs](https://ui.shadcn.com/docs/tailwind-v4) — confirmed Tailwind v4 + React 19 compatibility; init command
- [shadcn/ui Form docs](https://ui.shadcn.com/docs/components/form) — FormField, FormControl, FormMessage pattern
- [shadcn/ui DataTable docs](https://ui.shadcn.com/docs/components/data-table) — TanStack Table integration, ColumnDef, custom cell rendering
- [shadcn/ui Avatar docs](https://ui.shadcn.com/docs/components/avatar) — AvatarImage + AvatarFallback pattern
- [TanStack Query v5 Mutations docs](https://tanstack.com/query/latest/docs/framework/react/guides/mutations) — useMutation + onSuccess invalidateQueries
- [Spring Boot uploading files guide](https://spring.io/guides/gs/uploading-files/) — MultipartFile pattern; StandardServletMultipartResolver
- [Flyway Spring Boot integration](https://blog.jetbrains.com/idea/2024/11/how-to-use-flyway-for-database-migrations-in-spring-boot-applications/) — naming convention, auto-configuration, best practices

### Secondary (MEDIUM confidence)
- [Baeldung: JPA ElementCollection](https://www.baeldung.com/jpa-persisting-enums-in-jpa) — @Enumerated(EnumType.STRING) pattern; ORDINAL pitfall
- [Baeldung: Flyway](https://www.baeldung.com/database-migrations-with-flyway) — migration naming, directory structure
- [WebSearch: JPA vs jOOQ 2025 comparison](https://hackernoon.com/comparing-database-integration-approaches-in-spring-boot-spring-data-jpa-vs-spring-jdbc-vs-jooq) — JPA appropriate for CRUD-heavy phases; jOOQ for complex query phases
- [WebSearch: shadcn Tailwind v4 changelog](https://ui.shadcn.com/docs/changelog/2025-02-tailwind-v4) — forwardRef removal, data-slot attributes, tw-animate-css deprecation

### Tertiary (LOW confidence — training data, verify before use)
- Spring `open-in-view: false` recommendation — standard practice per Baeldung/community; verify against Spring Boot 3 defaults
- Jersey number uniqueness scope (Q3 above) — design decision, not a documented pattern

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — core libraries confirmed via official docs and Context7; versions verified
- Architecture patterns: HIGH — JPA ElementCollection, Flyway, REST CRUD are well-documented patterns
- Schema design: HIGH — derived from architecture research; all tables specified with correct constraints
- Pitfalls: HIGH (enum ordinal, schema completeness, jersey uniqueness) / MEDIUM (photo security for MVP context)
- shadcn/ui Tailwind v4 + React 19: HIGH — confirmed from official changelog (Feb 2025) and docs

**Research date:** 2026-02-27
**Valid until:** 2026-03-27 (stable libraries; shadcn/ui moves fast — re-verify init command if >30 days pass)
