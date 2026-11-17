import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import { matchesApi } from '@/api/matches';
import { queryKeys } from '@/lib/queryKeys';
import type { ParseResponse, PlayerMapping, ConfirmRequest, MappedPlayerDto, ParsedGoalDto, ParsedSubDto, ConfirmResponse } from '@/types/import';
import { useParseCsv, useConfirmImport } from './useImportMutations';
import { ImportPreviewTable } from './ImportPreviewTable';
import { FORMATIONS, FORMATION_LABELS, DEFAULT_FORMATION, type Formation } from '@/types/match';

type Step = 'upload' | 'preview' | 'warning' | 'success';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImportDialog({ open, onOpenChange }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState<Step>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'create' | 'attach'>('create');
  const [tournamentId, setTournamentId] = useState<number | ''>('');
  const [matchId, setMatchId] = useState<number | ''>('');
  const [parseResult, setParseResult] = useState<ParseResponse | null>(null);
  const [resolvedOverrides, setResolvedOverrides] = useState<Record<string, number | null | 'guest'>>({});
  const [updateScore, setUpdateScore] = useState(false);
  const [editableOpponent, setEditableOpponent] = useState('');
  const [editableDate, setEditableDate] = useState('');
  const [confirmResult, setConfirmResult] = useState<ConfirmResponse | null>(null);
  // The manager's explicit Formation pick; null = no pick since the last selection change (D-117-11).
  const [formationChoice, setFormationChoice] = useState<Formation | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseMutation = useParseCsv();
  const confirmMutation = useConfirmImport();

  const { data: tournaments = [] } = useQuery({
    queryKey: queryKeys.tournaments.all,
    queryFn: tournamentsApi.getAll,
    enabled: open,
  });

  const { data: matches = [] } = useQuery({
    queryKey: queryKeys.matches.all,
    queryFn: matchesApi.getAll,
    enabled: open && mode === 'attach',
  });

  // Formation is only asked for 9v9 imports (D-117-09). Derived at render time, so an
  // attach selection made before the lists resolve still lands on its stored value.
  const selectedMatch = mode === 'attach' && matchId !== '' ? matches.find(m => m.id === matchId) : undefined;
  const formatTournamentId = mode === 'create'
    ? (tournamentId !== '' ? tournamentId : undefined)
    : selectedMatch?.tournamentId;
  const formatTournament = tournaments.find(t => t.id === formatTournamentId);
  const formatSquadSize = formatTournament?.squadSize;
  const showFormation = formatSquadSize === 9;
  // Phase 116 WR-01: position codes are translated for this squad size at write time, so a
  // tournament left on the wrong default must be visible before confirm. NULL reads as 7 (D-116-07).
  const formatNote = formatTournament ? (
    <p className="mt-1 text-xs text-muted-foreground">
      {formatTournament.squadSize ?? 7}v{formatTournament.squadSize ?? 7} tournament
    </p>
  ) : null;
  const formation: Formation = formationChoice
    ?? (mode === 'attach' ? selectedMatch?.formation ?? DEFAULT_FORMATION : DEFAULT_FORMATION);

  // Reset on open/close — `open` in deps per CLAUDE.md dialog reset rule
  useEffect(() => {
    if (!open) {
      setStep('upload');
      setFile(null);
      setMode('create');
      setTournamentId('');
      setMatchId('');
      setParseResult(null);
      setResolvedOverrides({});
      setUpdateScore(false);
      setEditableOpponent('');
      setEditableDate('');
      setConfirmResult(null);
      setFormationChoice(null);
      parseMutation.reset();
      confirmMutation.reset();
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasUnresolvedAmbiguous = parseResult?.playerMappings.some(m => {
    if (m.status !== 'AMBIGUOUS') return false;
    return resolvedOverrides[m.csvName] === undefined;
  }) ?? false;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFile(e.target.files?.[0] ?? null);
  }

  function handleOverrideChange(csvName: string, playerId: number | null | 'guest') {
    setResolvedOverrides(prev => ({ ...prev, [csvName]: playerId }));
  }

  function handleUpload() {
    if (!file) return;
    const mId = mode === 'attach' && matchId !== '' ? Number(matchId) : undefined;
    parseMutation.mutate(
      { file, mode, matchId: mId },
      {
        onSuccess: (data) => {
          setParseResult(data);
          setEditableOpponent(data.csvOpponent);
          setEditableDate(data.csvMatchDate);
          setUpdateScore(false);
          setStep('preview');
        },
      }
    );
  }

  function handlePreviewNext() {
    if (!parseResult) return;
    if (parseResult.isReimport) {
      if (parseResult.manuallyEditedPlayerNames.length > 0) {
        setStep('warning');
      } else {
        // Re-import but no manually edited stats — overwrite without warning
        handleConfirm(true);
      }
    } else {
      handleConfirm(false);
    }
  }

  function handleConfirm(confirmOverwrite: boolean) {
    if (!parseResult) return;

    const players: MappedPlayerDto[] = parseResult.playerMappings
      .map(m => {
        const override = resolvedOverrides[m.csvName];
        if (override === null || override === 'guest') return null; // skip and guest both excluded from stats
        const playerId = override !== undefined ? override : m.matchedPlayerId;
        if (playerId === null || playerId === undefined) return null;
        return {
          playerId: playerId as number,
          minutesPlayed: m.minutesPlayed,
          positionMinutes: m.positionMinutes,
          isStarter: m.isStarter,
        } satisfies MappedPlayerDto;
      })
      .filter((p): p is MappedPlayerDto => p !== null);

    function isSkipped(csvName: string | null | undefined): boolean {
      if (!csvName) return false;
      const mapping = parseResult!.playerMappings.find(m => m.csvName.trim() === csvName.trim());
      if (!mapping) return false;
      return resolvedOverrides[mapping.csvName] === null;
    }

    function isGuest(csvName: string | null | undefined): boolean {
      if (!csvName) return false;
      const mapping = parseResult!.playerMappings.find(m => m.csvName.trim() === csvName.trim());
      if (!mapping) return false;
      return resolvedOverrides[mapping.csvName] === 'guest';
    }

    function getGuestName(csvName: string | null | undefined): string | null {
      if (!csvName) return null;
      const mapping = parseResult!.playerMappings.find(m => m.csvName.trim() === csvName.trim());
      if (!mapping) return null;
      if (resolvedOverrides[mapping.csvName] === 'guest') return mapping.csvName;
      return null;
    }

    // Opponent goals from CSV (isOwnGoal=true in ParseResponse) are stored as GOAL + player=null + ownGoal=false.
    // The MatchEventTable already handles this pattern as "isOpponentGoal" (GOAL, ownGoal=false, playerId=null).
    const goals: ParsedGoalDto[] = (parseResult.goalEvents ?? [])
      .filter(g => {
        // Drop goal if scorer is skipped (own goals have no scorer, always keep)
        if (!g.isOwnGoal && g.scorerCsvName && isSkipped(g.scorerCsvName)) return false;
        return true;
      })
      .map(g => {
        if (g.isOwnGoal) {
          // Opponent scored — no roster player, not an own goal by our team
          return { minute: g.minute, scorerPlayerId: null, assisterPlayerId: null, isOwnGoal: false };
        }
        const scorerId = isGuest(g.scorerCsvName) ? null : resolveNameToId(g.scorerCsvName, parseResult!.playerMappings, resolvedOverrides);
        const scorerGuestName = getGuestName(g.scorerCsvName);
        // If assister is skipped, set assister to null but keep the goal
        const assisterSkipped = g.assisterCsvName ? isSkipped(g.assisterCsvName) : false;
        const assisterId = assisterSkipped ? null
          : isGuest(g.assisterCsvName) ? null
          : (g.assisterCsvName ? resolveNameToId(g.assisterCsvName, parseResult!.playerMappings, resolvedOverrides) : null);
        const assisterGuestName = assisterSkipped ? null : getGuestName(g.assisterCsvName);
        return {
          minute: g.minute,
          scorerPlayerId: scorerId,
          scorerGuestName: scorerGuestName ?? undefined,
          assisterPlayerId: assisterId,
          assisterGuestName: assisterGuestName ?? undefined,
          isOwnGoal: false,
        };
      });

    const subs: ParsedSubDto[] = (parseResult.subEvents ?? [])
      .filter(s => {
        // Drop sub if EITHER player is skipped
        if (isSkipped(s.playerInCsvName) || isSkipped(s.playerOutCsvName)) return false;
        return true;
      })
      .map(s => ({
        minute: s.minute,
        playerInId: isGuest(s.playerInCsvName) ? null : resolveNameToId(s.playerInCsvName, parseResult!.playerMappings, resolvedOverrides),
        playerInGuestName: getGuestName(s.playerInCsvName) ?? undefined,
        playerOutId: isGuest(s.playerOutCsvName) ? null : resolveNameToId(s.playerOutCsvName, parseResult!.playerMappings, resolvedOverrides),
        playerOutGuestName: getGuestName(s.playerOutCsvName) ?? undefined,
      }));

    const req: ConfirmRequest = {
      mode,
      matchId: mode === 'attach' && matchId !== '' ? Number(matchId) : undefined,
      tournamentId: mode === 'create' && tournamentId !== '' ? Number(tournamentId) : undefined,
      matchDate: mode === 'create' ? editableDate : undefined,
      opponent: mode === 'create' ? editableOpponent : undefined,
      formation: showFormation ? formation : undefined,
      updateScore,
      goalsFor: parseResult.csvGoalsFor,
      goalsAgainst: parseResult.csvGoalsAgainst,
      confirmOverwrite,
      players,
      goals,
      subs,
      filename: file?.name ?? '',
    };

    confirmMutation.mutate(req, {
      onSuccess: (data) => {
        setConfirmResult(data);
        setStep('success');
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* The shared content is centred with translate-y-[-50%], so without this cap a tall step runs
          off the top and bottom of the screen. The footer scrolls with the content (138 D-07, D-09).
          The width stays inside the primitive's 1rem side gutter: a bare max-w-4xl displaced its
          max-w-[calc(100%-2rem)] in tailwind-merge, so phones got an edge-to-edge dialog (138 WR-01). */}
      <DialogContent
        className="sm:max-w-[min(56rem,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto"
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle>Import SubTime CSV</DialogTitle>
        </DialogHeader>

        {/* STEP 1: Upload */}
        {step === 'upload' && (
          <div className="min-w-0 space-y-4">
            <div>
              <Label>CSV File</Label>
              <Input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileChange} className="mt-1" />
            </div>
            <div>
              <Label>Match Mode</Label>
              <Select
                value={mode}
                onValueChange={v => { setMode(v as 'create' | 'attach'); setFormationChoice(null); }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="create">Create new match from CSV</SelectItem>
                  <SelectItem value="attach">Attach to existing match</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {mode === 'create' && (
              <div>
                <Label>Tournament</Label>
                <Select
                  value={tournamentId !== '' ? String(tournamentId) : ''}
                  onValueChange={v => { setTournamentId(Number(v)); setFormationChoice(null); }}
                >
                  {/* w-fit trigger: a long name pushed it past the 360px dialog. max-w-full caps it;
                      the label truncates on an inner block span (flex button/value are inert, D-06). */}
                  <SelectTrigger className="mt-1 max-w-full">
                    <SelectValue placeholder="Select tournament...">
                      {formatTournament ? (
                        <span className="truncate block min-w-0">{formatTournament.name}</span>
                      ) : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {tournaments.map(t => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formatNote}
              </div>
            )}

            {mode === 'attach' && (
              <div>
                <Label>Match</Label>
                <Select
                  value={matchId !== '' ? String(matchId) : ''}
                  onValueChange={v => { setMatchId(Number(v)); setFormationChoice(null); }}
                >
                  <SelectTrigger className="mt-1 max-w-full">
                    <SelectValue placeholder="Select match...">
                      {selectedMatch ? (
                        <span className="truncate block min-w-0">
                          {selectedMatch.opponent} — {selectedMatch.matchDate}
                        </span>
                      ) : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {matches.map(m => (
                      <SelectItem key={m.id} value={String(m.id)}>
                        {m.opponent} — {m.matchDate}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formatNote}
              </div>
            )}

            {showFormation && (
              <div>
                <Label htmlFor="import-formation">Formation</Label>
                <Select value={formation} onValueChange={v => setFormationChoice(v as Formation)}>
                  <SelectTrigger id="import-formation" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FORMATIONS.map(f => (
                      <SelectItem key={f} value={f}>
                        {FORMATION_LABELS[f]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-1 text-xs text-muted-foreground">Pick the formation the team played. Position minutes are stored under its roles.</p>
              </div>
            )}

            {parseMutation.isError && (
              <p className="text-sm text-destructive">{parseMutation.error?.message}</p>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button
                onClick={handleUpload}
                disabled={
                  !file ||
                  parseMutation.isPending ||
                  (mode === 'create' && tournamentId === '') ||
                  (mode === 'attach' && matchId === '')
                }
              >
                {parseMutation.isPending ? 'Parsing...' : 'Upload & Preview'}
              </Button>
            </DialogFooter>
          </div>
        )}

        {/* STEP 2: Preview */}
        {step === 'preview' && parseResult && (
          // min-w-0: DialogContent is a grid, so without it a nowrap dropdown label sets the column's
          // minimum width and pushes the step past the dialog at 360px (GetLinkDialog IN-05).
          <div className="min-w-0 space-y-4">
            {mode === 'create' ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Opponent</Label>
                  <Input
                    className="mt-1"
                    value={editableOpponent}
                    onChange={e => setEditableOpponent(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Match Date</Label>
                  <Input
                    className="mt-1"
                    type="date"
                    value={editableDate}
                    onChange={e => setEditableDate(e.target.value)}
                  />
                </div>
                <div className="col-span-2 text-sm text-muted-foreground">
                  Score from CSV: {parseResult.csvGoalsFor}:{parseResult.csvGoalsAgainst}
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                <span className="font-medium">{parseResult.csvOpponent}</span>
                {' — '}{parseResult.csvMatchDate}
                {' — '}{parseResult.csvGoalsFor}:{parseResult.csvGoalsAgainst}
              </div>
            )}

            {parseResult.scoreConflict && (
              <div className="border border-yellow-300 bg-yellow-50 rounded p-3 text-sm space-y-2">
                <p className="font-medium">Score conflict</p>
                <p>
                  Existing: {parseResult.scoreConflict.existingGoalsFor}:{parseResult.scoreConflict.existingGoalsAgainst}
                  {' vs CSV: '}{parseResult.scoreConflict.csvGoalsFor}:{parseResult.scoreConflict.csvGoalsAgainst}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={!updateScore ? 'default' : 'outline'}
                    onClick={() => setUpdateScore(false)}
                  >
                    Keep existing
                  </Button>
                  <Button
                    size="sm"
                    variant={updateScore ? 'default' : 'outline'}
                    onClick={() => setUpdateScore(true)}
                  >
                    Update to CSV
                  </Button>
                </div>
              </div>
            )}

            <ImportPreviewTable
              mappings={parseResult.playerMappings}
              resolvedOverrides={resolvedOverrides}
              onOverrideChange={handleOverrideChange}
            />

            {hasUnresolvedAmbiguous && (
              <p className="text-sm text-destructive">
                Resolve all ambiguous players before confirming.
              </p>
            )}

            {confirmMutation.isError && (
              <p className="text-sm text-destructive">{confirmMutation.error?.message}</p>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setStep('upload')}>Back</Button>
              <Button
                onClick={handlePreviewNext}
                disabled={hasUnresolvedAmbiguous || confirmMutation.isPending}
              >
                {confirmMutation.isPending ? 'Importing...' : 'Confirm Import'}
              </Button>
            </DialogFooter>
          </div>
        )}

        {/* STEP 3: Re-import warning */}
        {step === 'warning' && parseResult && (
          <div className="min-w-0 space-y-4">
            <div className="border border-orange-300 bg-orange-50 rounded p-3 text-sm">
              <p className="font-medium mb-2">Re-import warning</p>
              <p>
                The following players have manually edited stats that will be overwritten by this import:
              </p>
              <ul className="mt-2 list-disc list-inside">
                {parseResult.manuallyEditedPlayerNames.map(name => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
              <p className="mt-2">CSV-sourced stats and events will be replaced. Manual events (e.g. cards) are preserved.</p>
            </div>

            {confirmMutation.isError && (
              <p className="text-sm text-destructive">{confirmMutation.error?.message}</p>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setStep('preview')}>Back</Button>
              <Button
                variant="destructive"
                onClick={() => handleConfirm(true)}
                disabled={confirmMutation.isPending}
              >
                {confirmMutation.isPending ? 'Importing...' : 'Overwrite and Import'}
              </Button>
            </DialogFooter>
          </div>
        )}

        {/* STEP 4: Success */}
        {step === 'success' && confirmResult && (
          <div className="min-w-0 space-y-4">
            <div className="border border-green-300 bg-green-50 rounded p-3 text-sm">
              <p className="font-medium mb-1">Import complete</p>
              <p>{confirmResult.statsWritten} player stat{confirmResult.statsWritten !== 1 ? 's' : ''} imported, {confirmResult.eventsWritten} event{confirmResult.eventsWritten !== 1 ? 's' : ''} recorded.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
              <Button onClick={() => { onOpenChange(false); navigate(`/matches/${confirmResult.matchId}`, { state: { from: location.pathname } }); }}>
                View Match
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function resolveNameToId(
  csvName: string | null | undefined,
  mappings: PlayerMapping[],
  overrides: Record<string, number | null | 'guest'>
): number | null {
  if (!csvName) return null;
  const mapping = mappings.find(m => m.csvName.trim() === csvName.trim());
  if (!mapping) return null;
  const override = overrides[mapping.csvName];
  if (override === null || override === 'guest') return null;
  if (override !== undefined) return override;
  return mapping.matchedPlayerId;
}
