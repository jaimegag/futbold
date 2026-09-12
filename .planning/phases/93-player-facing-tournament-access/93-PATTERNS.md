# Phase 93: Player-Facing Tournament Access - Pattern Map

**Mapped:** 2026-09-12
**Files analyzed:** 14 (4 backend new endpoints + 2 backend modified files/repos + 1 IT extension; 6 frontend modified pages/components + token-link helper)
**Analogs found:** 14 / 14

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` (add 4 GETs, D-06) | controller | request-response | itself — `getSeasons`/`getTournaments` (`:92-112`) | exact |
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` `getTournaments` (D-01/D-04 scope) | controller | request-response, CRUD-read | `TournamentController.getById` mirrored under token prefix | exact |
| `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` (new scoped query, D-01/D-02) | model/repository | CRUD-read | `findDistinctSeasons()` `@Query` (same file) | exact |
| `backend/src/test/java/.../PlayerViewControllerIT.java` (extend) | test | request-response | itself — `getTournaments_validToken_returnsGlobalList` etc. | exact |
| `frontend/src/App.tsx` (move 2 routes out of `ProtectedRoute`, D-11) | route | request-response | `/players/:id` route (`:43`) | exact |
| `frontend/src/features/tournament/TournamentPage.tsx` (dual-auth branch, D-01/D-03/D-13) | component/page | request-response | `PlayerDetailPage.tsx` dual-auth shape | role-match |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` (dual-auth branch, D-06/D-08/D-09/D-12) | component/page | request-response | `PlayerDetailPage.tsx` dual-auth shape | role-match |
| `frontend/src/features/player-view/PlayerViewHeader.tsx` (add `navLink` slot, D-14) | component | request-response | itself (extend props) | exact |
| `frontend/src/features/match/MatchTable.tsx` (add `disableNavigation`-style prop, D-15/D-16) | component | request-response | itself — existing `hideTournamentColumn`/`hideActions` props | exact |
| `frontend/src/features/tournament/CupBracketSection.tsx` (branch empty copy + drop View link, D-15/D-16) | component | request-response | itself (existing `canWrite`-gated `+ Add additional match`, `:252` area) | exact |
| `frontend/src/features/tournament/LeagueStandingsTable.tsx` (token query branch) | component | request-response | `PlayerTradingCard.tsx:150-159` token-vs-session branch | role-match |
| `frontend/src/api/playerView.ts` (4 new token calls) | service/api-client | request-response | itself — `getSeasons`/`getTournaments` entries | exact |
| link-helper (new, D-12 — shape is discretion) | utility | transform | `GetLinkDialog.tsx:77` `shareUrl` construction | role-match |
| `frontend/src/features/match/MatchTable.test.tsx` / new negative-assertion test for D-17 | test | transform (structural assertion) | `frontend/src/features/match/MatchDetailPage.test.tsx` (`:348-358` negative-assertion form) | exact |

## Pattern Assignments

### Backend: four new token GETs on `PlayerViewController.java` (D-06)

**Analog:** `PlayerViewController.java` itself, `getSeasons`/`getTournaments` (`:92-112`), plus the handlers they mirror in `TournamentController.java` and `MatchController.java`.

**Imports already present in `PlayerViewController.java`** (no new imports needed beyond what four new handlers require — likely none, since they reuse existing DTOs per D-07):
```java
import com.futbold.player.Player;
import com.futbold.tournament.TournamentDto;
import com.futbold.tournament.TournamentService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
```
If the new `matches` handler needs `MatchDto`/a match service, add:
```java
import com.futbold.match.MatchDto;
import com.futbold.match.MatchService;
```

**Defense-in-depth check pattern (WR-02 reference, `:94-96`)** — copy verbatim into each of the four new handlers:
```java
@GetMapping("/api/player/{token}/tournaments")
public List<TournamentDto.TournamentResponse> getTournaments(@PathVariable String token, HttpServletRequest request) {
    if (request.getAttribute("resolvedPlayer") == null) {
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
    }
    // ... delegate to service
}
```
Note: `getStats`/`getMatchHistory` (`:69-89`) cast `resolvedPlayer` to `Player` because they need the player object for scoping; `getSeasons`/`getTournaments` only null-check it because they were global (D-02). **The four new D-06 endpoints need the `Player player = (Player) request.getAttribute("resolvedPlayer");` cast form** (like `getStats`), not the null-check-only form — because D-01 requires scoping the list variant, and even the unscoped detail/standings/bracket/matches variants need `player` in scope for future defense-in-depth even if unused directly today. Use this shape:
```java
@GetMapping("/api/player/{token}/tournaments/{id}")
public TournamentDto.TournamentResponse getTournamentDetail(
        @PathVariable String token, @PathVariable Long id, HttpServletRequest request) {
    Player player = (Player) request.getAttribute("resolvedPlayer");
    if (player == null) {
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
    }
    return tournamentService.findById(id); // D-08: not scoped, any token may open any tournament by id
}
```

**Handler bodies to mirror, one per existing manager-session analog:**
- `tournaments/{id}` → `TournamentController.getById` (`:23-25`): `return tournamentService.findById(id);`
- `tournaments/{id}/standings` → `TournamentController.getStandings` (`:59-61`): `return tournamentService.getStandings(id);`
- `tournaments/{id}/bracket` → `TournamentController.getBracket` (`:88-90`): `return tournamentService.getBracket(id);`
- `tournaments/{id}/matches` → new: needs a **tournament-scoped** match query. `MatchController.getAll()` (`:19`) returns everything unfiltered; there is no existing per-tournament match endpoint on the session side (`TournamentDetailPage.tsx:31` currently filters client-side). Add a service/repository method, e.g. on `MatchService`/`MatchRepository`, `findByTournamentId(Long tournamentId)`, and call it here — this is new server-side filtering logic, not a straight mirror; use `TournamentRepository.findDistinctSeasons()`'s `@Query` shape below as the JPQL reference if a custom query is needed.

**D-01/D-04 scoped tournaments-list query — reference for the new repository method:**
```java
// TournamentRepository.java — nearest precedent for a scoped @Query
@Query("SELECT DISTINCT t.season FROM Tournament t WHERE t.season IS NOT NULL ORDER BY t.season DESC")
List<String> findDistinctSeasons();
```
The D-01 query needs a join through `match_squads` (or `MatchSquadRepository`, per CONTEXT's "Claude's Discretion"). Reference shape (adapt to actual entity/field names — verify via `MatchSquad`/`Tournament`/`Match` entity relations before writing):
```java
// Candidate on TournamentRepository — "played in" = has a match_squads row (D-02)
@Query("""
    SELECT DISTINCT t FROM Tournament t
    JOIN Match m ON m.tournament = t
    JOIN MatchSquad ms ON ms.match = m
    WHERE ms.player.id = :playerId
    ORDER BY t.createdAt DESC
    """)
List<Tournament> findByPlayerId(@Param("playerId") Long playerId);
```

**Error handling:** unchanged from the rest of the file — `ResponseStatusException(HttpStatus.NOT_FOUND, ...)` is the only error path any of these four handlers need; `GlobalExceptionHandler` (project-wide) converts it to JSON per CLAUDE.md's canonical CRUD pattern. No new exception types.

---

### Backend: `PlayerViewControllerIT.java` extension (D-10)

**Analog:** the file's own existing test methods — `getTournaments_validToken_returnsGlobalList` (the exact pattern to copy and re-purpose for the *scoped* assertion), `getStats_expiredToken_returns401WithExpiredCode`, `getStats_unknownToken_returns401`.

**URL-builder-per-endpoint convention** (`:65-83`) — add one private method per new endpoint:
```java
private String playerTournamentsUrl(String token) {
    return "http://localhost:" + port + "/api/player/" + token + "/tournaments";
}
// add:
private String tournamentDetailUrl(String token, Long tournamentId) {
    return "http://localhost:" + port + "/api/player/" + token + "/tournaments/" + tournamentId;
}
private String tournamentStandingsUrl(String token, Long tournamentId) { /* .../standings */ }
private String tournamentBracketUrl(String token, Long tournamentId) { /* .../bracket */ }
private String tournamentMatchesUrl(String token, Long tournamentId) { /* .../matches */ }
```

**Scoped-list assertion pattern (D-01/D-03) — new test, modeled on the existing global-list test:**
```java
@Test
void getTournaments_validToken_returnsOnlyPlayerScopedTournaments() {
    // seed two tournaments; put a match_squads row for this player in only one
    Tournament played = tournamentRepository.save(Tournament.builder()
            .name("Played In").format(TournamentFormat.LEAGUE).season("2026").build());
    Tournament notPlayed = tournamentRepository.save(Tournament.builder()
            .name("Not Played In").format(TournamentFormat.LEAGUE).season("2026").build());
    // ... create a Match under `played`, save a MatchSquad row for playerId

    var tokenResponse = restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
    String token = tokenResponse.getBody().token();

    var response = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
    assertThat(response.getBody()).hasSize(1); // only "Played In"
}

@Test
void getTournaments_validToken_noSquadRows_returnsEmptyList() {
    // D-03: a player with zero squad rows gets [], not the global list
    var tokenResponse = restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
    String token = tokenResponse.getBody().token();
    var response = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);
    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
    assertThat(response.getBody()).isEmpty();
}
```
The existing `getTournaments_validToken_returnsGlobalList` test (`:220-238`) **must be updated/renamed** — its comment "Return global tournament list — no player filtering (D-02)" is being reversed by D-01; do not leave it asserting the old behavior.

**401 invalid/expired-token pattern to replicate per new endpoint** (copy exactly, swap URL builder):
```java
@Test
void getTournamentDetail_invalidToken_returns401() {
    String randomToken = UUID.randomUUID().toString();
    var response = restTemplate.getForEntity(tournamentDetailUrl(randomToken, 1L), Map.class);
    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
}
```

**Folded-todo IT (seasons, D-05)** — one new test, no scoping:
```java
@Test
void getSeasons_includesSeasonFromTournamentWithNoImportedStats() {
    tournamentRepository.save(Tournament.builder()
            .name("No Stats Yet").format(TournamentFormat.LEAGUE).season("2027-28").build());
    var tokenResponse = restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
    String token = tokenResponse.getBody().token();
    var response = restTemplate.getForEntity(playerSeasonsUrl(token), List.class);
    assertThat(response.getBody()).contains("2027-28");
}
```

---

### Frontend: `App.tsx` route move (D-11)

**Analog:** the existing `/players/:id` standalone route (`:43`).

**Current shape** (`App.tsx:33-56`):
```tsx
<Route path="/players/:id" element={<PlayerDetailPage />} />
<Route element={<ProtectedRoute><ManagerLayout /></ProtectedRoute>}>
  <Route path="/" element={<Navigate to="/roster" replace />} />
  <Route path="/roster" element={<RosterPage />} />
  <Route path="/tournaments" element={<TournamentPage />} />
  <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
  ...
</Route>
```
**Target shape** — move the two tournament routes to standalone, alongside `/players/:id`:
```tsx
<Route path="/players/:id" element={<PlayerDetailPage />} />
<Route path="/tournaments" element={<TournamentPage />} />
<Route path="/tournaments/:id" element={<TournamentDetailPage />} />
<Route element={<ProtectedRoute><ManagerLayout /></ProtectedRoute>}>
  <Route path="/" element={<Navigate to="/roster" replace />} />
  <Route path="/roster" element={<RosterPage />} />
  <Route path="/matches" element={<MatchesPage />} />
  <Route path="/matches/:id" element={<MatchDetailPage />} /> {/* D-15 backstop: stays protected */}
  ...
</Route>
```

---

### Frontend: `TournamentPage.tsx` and `TournamentDetailPage.tsx` dual-auth branch

**Analog:** `PlayerDetailPage.tsx` end to end — this is the file both new dual-auth pages must structurally match.

**Token/session detection (`PlayerDetailPage.tsx:24-28`):**
```tsx
const [searchParams] = useSearchParams();
const { user, isLoading: authLoading } = useAuth();
const token = searchParams.get('token');
const isManager = !!user;
```

**No-auth dead end — `PlayerDetailPage.tsx:89-96` — D-13 explicitly DIVERGES here.** Do NOT copy this branch verbatim for `/tournaments`/`/tournaments/:id`; per D-13, redirect instead:
```tsx
// PlayerDetailPage's dead-end (do NOT reuse for tournaments):
if (!user && !token) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <p className="text-center text-muted-foreground max-w-sm">
        You need a valid player link to view this page.
      </p>
    </div>
  );
}
// D-13's required replacement on TournamentPage / TournamentDetailPage:
if (!authLoading && !user && !token) {
  return <Navigate to="/login" replace />;
}
```

**Expired/invalid-token split — `PlayerDetailPage.tsx:99-113` — D-13 KEEPS this shape verbatim** for the two tournament pages' own token-error branch:
```tsx
if (statsQuery.error) {
  const errCode = statsQuery.error instanceof ApiError ? statsQuery.error.message : '';
  const isExpired = errCode === 'EXPIRED';
  const isInvalidToken = errCode === 'INVALID_TOKEN';
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <p className="text-center text-muted-foreground max-w-sm">
        {isExpired
          ? 'This link has expired. Ask your manager for a new one.'
          : isInvalidToken
          ? 'This player link is invalid. Ask your manager for a new one.'
          : 'Tournament not found.'}
      </p>
    </div>
  );
}
```

**Manager branch rendering its own `AppNav` — `PlayerDetailPage.tsx:168-169`** (leaving `ManagerLayout`'s `<Outlet />` means each page must self-render chrome):
```tsx
if (isManager) {
  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      {/* existing TournamentPage/TournamentDetailPage body, unchanged */}
    </div>
  );
}
```

**Token layout with `PlayerViewHeader` — `PlayerDetailPage.tsx:238-261`** (mirrors this shape, per D-14):
```tsx
return (
  <div className="min-h-screen bg-background">
    <PlayerViewHeader
      playerName={player.name}
      jerseyNumber={player.jerseyNumber}
      photoUrl={player.photoUrl}
      navLink={{ label: '← My Card', href: buildTokenHref(`/players/${playerId}`, token) }}
    />
    {/* PageShell + existing table/detail content */}
  </div>
);
```

**Query token-branching — copy `PlayerDetailPage.tsx:44-53`'s shape** for `TournamentPage`'s `tournamentsApi.getAll()` call (D-01) and for the three `TournamentDetailPage` queries + `LeagueStandingsTable`'s own query:
```tsx
const statsQuery = useQuery({
  queryKey: isManager ? queryKeys.players.detailStats(playerId) : queryKeys.players.viewStats(token!),
  queryFn: () => isManager ? playerViewApi.getManagerStats(playerId) : playerViewApi.getStats(token!),
  enabled: !authLoading && (isManager || !!token),
  retry: false,
});
// applied to TournamentPage:
const tournamentsQuery = useQuery({
  queryKey: isManager ? queryKeys.tournaments.all : queryKeys.tournaments.viewAll(token!),
  queryFn: () => isManager ? tournamentsApi.getAll() : playerViewApi.getTournaments(token!),
  enabled: !authLoading && (isManager || !!token),
});
```

**Token-only error copy for the list page (E3/error) — new, no existing analog to copy verbatim** — do NOT reuse `TournamentPage.tsx:78`'s "Is the backend running?" for the token branch:
```tsx
// session branch (unchanged):
"Failed to load tournaments. Is the backend running?"
// token branch (new, non-actionable-to-a-server-parent copy):
"Couldn't load tournaments. Please try again later."
```

**D-03 empty state** — new bordered box, sibling pattern to `TournamentTable`'s own `isEmpty` box and `MatchTable`'s mobile empty box (`MatchTable.tsx:172-174`):
```tsx
<div className="rounded-md border py-12 px-4 text-center">
  <p className="text-sm font-semibold">No tournaments yet</p>
  <p className="text-sm text-muted-foreground mt-1">Check back after your first match.</p>
</div>
```

**D-12 back-link token propagation — `TournamentDetailPage.tsx:46` and `:57`, both `<Link to="/tournaments" ...>`:**
```tsx
// current (session-only):
<Link to="/tournaments" className="text-sm text-muted-foreground hover:underline">&larr; Tournaments</Link>
// token-aware (D-12) — using the link helper (see below):
<Link to={buildTokenHref('/tournaments', token)} className="text-sm text-muted-foreground hover:underline">&larr; Tournaments</Link>
```

**D-06 removes the client-side match filter — `TournamentDetailPage.tsx:26-30`:**
```tsx
// current — fetches ALL matches, filters client-side:
const { data: allMatches, isLoading: matchesLoading } = useQuery({
  queryKey: queryKeys.matches.all,
  queryFn: matchesApi.getAll,
});
const tournamentMatches = (allMatches ?? []).filter(m => m.tournamentId === tournamentId);
// replacement — session keeps client-filter OR adopts new endpoint (planner's call per CONTEXT);
// token branch MUST use the new per-tournament endpoint:
const matchesQuery = useQuery({
  queryKey: isManager ? queryKeys.matches.byTournament(tournamentId) : queryKeys.tournaments.viewMatches(tournamentId, token!),
  queryFn: () => isManager ? matchesApi.getAll() /* or new session endpoint */ : playerViewApi.getTournamentMatches(token!, tournamentId),
  enabled: !isNaN(tournamentId) && (isManager || !!token),
});
```

---

### Frontend: `PlayerViewHeader.tsx` — add `navLink` slot (D-14)

**Analog:** itself — extend the existing props interface and JSX, do not create a new header component.

**Current** (`:1-27`):
```tsx
interface PlayerViewHeaderProps {
  playerName: string;
  jerseyNumber: number;
  photoUrl: string | null;
}
export function PlayerViewHeader({ playerName, jerseyNumber, photoUrl }: PlayerViewHeaderProps) {
  return (
    <header className="border-b bg-background">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
        {logoUrl && <img src={logoUrl} alt={teamName} className="h-8 w-8 object-contain" />}
        <span className="font-semibold text-lg">{teamName}</span>
      </div>
      ...
```
**Target** (per UI-SPEC's Interaction Contract → D-14) — add optional `navLink`, rendered top-right of the team-name row, and fix the overflow trap (E1/overflow, UI-SPEC) by giving the team name `min-w-0`/`truncate` and the row a `justify-between`:
```tsx
interface PlayerViewHeaderProps {
  playerName: string;
  jerseyNumber: number;
  photoUrl: string | null;
  navLink?: { label: string; href: string };
}
export function PlayerViewHeader({ playerName, jerseyNumber, photoUrl, navLink }: PlayerViewHeaderProps) {
  return (
    <header className="border-b bg-background">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3 justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {logoUrl && <img src={logoUrl} alt={teamName} className="h-8 w-8 object-contain shrink-0" />}
          <span className="font-semibold text-lg truncate min-w-0">{teamName}</span>
        </div>
        {navLink && (
          navLink.label === 'Tournaments' ? (
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link to={navLink.href}>{navLink.label}</Link>
            </Button>
          ) : (
            <Link to={navLink.href} className="text-sm text-muted-foreground hover:underline shrink-0">
              {navLink.label}
            </Link>
          )
        )}
      </div>
      {/* player-info row unchanged below */}
```
Note this is exactly the CLAUDE.md flex-truncation trap the UI-SPEC calls out (E1/overflow) — verify truncation in a real browser per CLAUDE.md's "assert the negative" / jsdom-cannot-observe-layout rule, not by asserting the `truncate` class is present.

---

### Frontend: `MatchTable.tsx` — inert row for token users (D-15/D-16)

**Analog:** itself — extend the existing `hideTournamentColumn`/`hideActions` prop convention (`:17-24`).

**Current props:**
```tsx
export interface MatchTableProps {
  matches: Match[];
  canWrite: boolean;
  onDelete: (match: Match) => void;
  hideTournamentColumn?: boolean;
  hideActions?: boolean;
}
```
**Add:**
```tsx
export interface MatchTableProps {
  ...
  /** D-15/D-16 — token viewers: no match-detail link, no hover affordance. NOT driven by useCanWrite(). */
  disableNavigation?: boolean;
}
```

**`resultClass()` (`:27-38`) — branch on the new prop, dropping only the `hover:` variant:**
```tsx
export function resultClass(match: Match, disableNavigation = false): string {
  if (match.status !== 'COMPLETED') return '';
  if (match.result === 'W') return disableNavigation
    ? 'bg-[rgba(34,197,94,0.05)]'
    : 'bg-[rgba(34,197,94,0.05)] hover:bg-[rgba(34,197,94,0.1)]';
  if (match.result === 'L') return disableNavigation
    ? 'bg-[rgba(239,68,68,0.05)]'
    : 'bg-[rgba(239,68,68,0.05)] hover:bg-[rgba(239,68,68,0.1)]';
  if (match.result === 'D') return disableNavigation
    ? 'bg-[rgba(245,158,11,0.05)]'
    : 'bg-[rgba(245,158,11,0.05)] hover:bg-[rgba(245,158,11,0.1)]';
  return '';
}
```

**Desktop `BrandTable` `onRowClick` (`:158`) — omit entirely when inert** (`BrandTable` derives `cursor-pointer` solely from its presence, `brand-table.tsx:85`):
```tsx
<BrandTable
  table={table}
  columnCount={columns.length}
  emptyMessage="No matches yet. Create one to get started."
  rowClassName={(row) => `${resultClass(row.original, disableNavigation) || 'bg-white'} [&_td]:py-3`}
  onRowClick={disableNavigation ? undefined : (row) => navigate(`/matches/${row.original.id}`, { state: { from: location.pathname } })}
/>
```

**Mobile card (`:180-186`) — drop `cursor-pointer` class AND `onClick` outright, not a no-op:**
```tsx
// current:
<div
  className="bg-white rounded-md border p-3 cursor-pointer"
  onClick={() => navigate(`/matches/${match.id}`, { state: { from: location.pathname } })}
>
// D-16 inert form:
<div
  className={`bg-white rounded-md border p-3 ${disableNavigation ? '' : 'cursor-pointer'}`}
  {...(disableNavigation ? {} : { onClick: () => navigate(`/matches/${match.id}`, { state: { from: location.pathname } }) })}
>
```

---

### Frontend: `CupBracketSection.tsx` — branch empty copy + drop View link (D-15/D-16)

**Analog:** itself — the existing `canWrite`-gated pattern one component down (`AddExternalMatchForm`'s `if (!canWrite) return null;`).

**Empty-bracket message (around `:252`, per UI-SPEC E6/empty) — currently unconditional:**
```tsx
// current (renders regardless of canWrite):
{rounds.length === 0 && (
  <p className="text-sm text-muted-foreground">No bracket matches yet. Add matches with a round label from the match detail page, or add additional results below.</p>
)}
// required fix — branch on canWrite:
{rounds.length === 0 && (
  <p className="text-sm text-muted-foreground">
    {canWrite
      ? 'No bracket matches yet. Add matches with a round label from the match detail page, or add additional results below.'
      : 'No bracket matches yet.'}
  </p>
)}
```

**"View" link removal (`:121`) — add a `disableNavigation` prop to `CupBracketSection`/`MatchCard`, thread down, and omit the `<Link>` entirely when set:**
```tsx
// current:
{match.type === 'OUR_MATCH' && match.matchId && (
  <Link to={`/matches/${match.matchId}`} state={{ from: location.pathname }} className="text-xs text-muted-foreground hover:underline">View</Link>
)}
// D-15/D-16 form:
{!disableNavigation && match.type === 'OUR_MATCH' && match.matchId && (
  <Link to={`/matches/${match.matchId}`} state={{ from: location.pathname }} className="text-xs text-muted-foreground hover:underline">View</Link>
)}
```
Prop threading follows the `canWrite` prop already threaded from `TournamentDetailPage.tsx:126` into `<CupBracketSection tournamentId={tournamentId} canWrite={canWrite} />` — add `disableNavigation={!isManager}` (or equivalent) at that same call site, NOT `useCanWrite()` (D-15's explicit prohibition).

---

### Frontend: `frontend/src/api/playerView.ts` — four new token calls

**Analog:** the file's own `getSeasons`/`getTournaments` entries (`:20-29`).

```ts
// existing pattern to copy:
getTournaments: (token: string): Promise<Tournament[]> =>
  fetch(`${BASE}/${token}/tournaments`, { credentials: 'include' }).then(r =>
    handleResponse<Tournament[]>(r)
  ),
// new entries, same shape:
getTournamentDetail: (token: string, tournamentId: number): Promise<Tournament> =>
  fetch(`${BASE}/${token}/tournaments/${tournamentId}`, { credentials: 'include' }).then(r =>
    handleResponse<Tournament>(r)
  ),
getTournamentStandings: (token: string, tournamentId: number) =>
  fetch(`${BASE}/${token}/tournaments/${tournamentId}/standings`, { credentials: 'include' }).then(r =>
    handleResponse<StandingsResponse>(r)
  ),
getTournamentBracket: (token: string, tournamentId: number) =>
  fetch(`${BASE}/${token}/tournaments/${tournamentId}/bracket`, { credentials: 'include' }).then(r =>
    handleResponse<BracketResponse>(r)
  ),
getTournamentMatches: (token: string, tournamentId: number): Promise<MatchResponse[]> =>
  fetch(`${BASE}/${token}/tournaments/${tournamentId}/matches`, { credentials: 'include' }).then(r =>
    handleResponse<MatchResponse[]>(r)
  ),
```
Import the response shapes from `@/types/tournament` / `@/types/match` (matching how `Tournament` is already imported at the top of this file), not new player-facing DTOs, per D-07.

---

### Frontend: D-12 token-link helper (new file or inline function)

**Analog:** `GetLinkDialog.tsx:75-77`'s `shareUrl` construction — the one place in the codebase that already builds a `?token=` URL:
```tsx
const shareUrl = generatedToken && player
  ? `${window.location.origin}/players/${player.id}?token=${generatedToken}`
  : null;
```
**Recommended helper** (shape is Claude's discretion per CONTEXT.md; a plain function is the lowest-ceremony option consistent with this analog):
```ts
// e.g. frontend/src/lib/playerViewLinks.ts
export function buildTokenHref(path: string, token: string | null | undefined): string {
  return token ? `${path}?token=${token}` : path;
}
```
Used at every D-12 call site: `PlayerViewHeader`'s `navLink.href`, the two `TournamentDetailPage` back-`<Link>`s, `TournamentTable`'s row-navigation, and any surviving `CupBracketSection` "View" link.

---

### Frontend: D-17 negative-assertion test

**Analog:** `frontend/src/features/match/MatchDetailPage.test.tsx` (`:340-358`) — the durable negative-assertion form this project already standardized on for exactly this class of defect (truncation) and CLAUDE.md explicitly names as the reference for "assert the negative."

```tsx
// pattern to copy (adapt subject from truncation to navigation-absence):
const truncEl = /* ... */;
expect(truncEl.tagName).not.toBe('BUTTON');
expect(truncEl.closest('button')).toBeNull();

// D-17 form — assert absence of any /matches/ anchor in the inert render, and that a row click does not navigate:
const { container } = render(<MatchTable matches={matches} canWrite={false} onDelete={() => {}} disableNavigation />);
const matchLinks = container.querySelectorAll('a[href*="/matches/"]');
expect(matchLinks).toHaveLength(0);

fireEvent.click(screen.getByText('Opponent Name'));
expect(mockNavigate).not.toHaveBeenCalled();
```

## Shared Patterns

### Token/session dual-auth branching
**Source:** `frontend/src/features/player-detail/PlayerDetailPage.tsx` (whole file, `:24-28` detection, `:44-53` query branching, `:168` manager chrome, `:238-261` token chrome)
**Apply to:** `TournamentPage.tsx`, `TournamentDetailPage.tsx`, `LeagueStandingsTable.tsx`'s query hook.
```tsx
const token = searchParams.get('token');
const isManager = !!user;
const query = useQuery({
  queryKey: isManager ? queryKeys.x.session(id) : queryKeys.x.view(token!),
  queryFn: () => isManager ? sessionApi.getX(id) : playerViewApi.getX(token!),
  enabled: !authLoading && (isManager || !!token),
});
```

### Defense-in-depth token handler check (backend)
**Source:** `PlayerViewController.java:94-96` (comment) and every existing token handler in that file
**Apply to:** all four new D-06 GET handlers.
```java
Player player = (Player) request.getAttribute("resolvedPlayer");
if (player == null) {
    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
}
```

### Presentational boolean-prop convention (frontend components)
**Source:** `MatchTable.tsx:17-24` (`hideTournamentColumn`, `hideActions`)
**Apply to:** `MatchTable`'s new `disableNavigation` prop, `CupBracketSection`'s equivalent — never a hook read inside the presentational component (D-15's explicit rejection of a token-awareness hook inside `MatchTable`/`CupBracketSection`).

### Error handling / 404-on-missing-token
**Source:** project-wide `ResponseStatusException` → `GlobalExceptionHandler` (CLAUDE.md "Canonical CRUD Pattern")
**Apply to:** all new backend handlers — no new exception types, no custom error DTOs.

### Negative structural assertions over positive ones
**Source:** `frontend/src/features/match/MatchDetailPage.test.tsx:340-358`, CLAUDE.md §"UI Components"
**Apply to:** D-17's vitest layer — assert absence of `/matches/` anchors and no-navigation-on-click, not presence of some other element.

## No Analog Found

> **Corrected 2026-09-12 (plan-checker advisory).** A row previously listed here claimed no
> per-tournament match query existed server-side. It does: `MatchRepository.findAllByTournamentIdWithTournament`
> (`backend/src/main/java/com/futbold/match/MatchRepository.java:14-15`) already `JOIN FETCH`es the tournament
> and orders by `m.matchDate DESC`, and has no callers. D-06's per-tournament match read needs only a
> `MatchService` wrapper, not a new query — which is what 93-02 plans. Row removed.

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| D-01's player-scoped tournament query (`match_squads` join) | model/repository | CRUD-read | Novel join (Tournament ← Match ← MatchSquad ← Player); no existing repository method performs this exact traversal. `findDistinctSeasons()` is the nearest `@Query` precedent for style only. |

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/{playerview,tournament,match,config}/`, `backend/src/test/java/com/futbold/playerview/`, `frontend/src/{App.tsx,features/{player-detail,player-view,tournament,match,roster},api,hooks}/`
**Files scanned:** 19 (all confirmed git-tracked via `git ls-files`)
**Pattern extraction date:** 2026-09-12
