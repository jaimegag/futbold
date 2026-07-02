import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Form, FormField, FormControl, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { tournamentsApi } from '@/api/tournaments';
import { useCreateMatch, useUpdateMatch } from './useMatchMutations';
import { queryKeys } from '@/lib/queryKeys';
import { CUP_ROUNDS, CUP_ROUND_LABELS, CUP_ROUND_CAPACITY, type CupRound } from '@/types/match';
import type { Match } from '@/types/match';

const matchSchema = z.object({
  tournamentId: z.number({ error: 'Tournament is required' }),
  matchDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  opponent: z.string().min(1, 'Opponent is required').max(200),
  venue: z.string().max(200).optional().or(z.literal('')),
  homeAway: z.enum(['HOME', 'AWAY', 'none']).optional(),
  round: z.enum(['none', ...CUP_ROUNDS]).optional(),
});

type MatchFormValues = z.infer<typeof matchSchema>;

interface MatchFormProps {
  open: boolean;
  onClose: () => void;
  editingMatch?: Match | null;
}

export function MatchForm({ open, onClose, editingMatch }: MatchFormProps) {
  const isEdit = editingMatch != null;
  const createMutation = useCreateMatch();
  const updateMutation = useUpdateMatch();

  const { data: tournaments = [] } = useQuery({
    queryKey: queryKeys.tournaments.all,
    queryFn: tournamentsApi.getAll,
  });

  const form = useForm<MatchFormValues>({
    resolver: zodResolver(matchSchema),
    defaultValues: {
      tournamentId: undefined,
      matchDate: '',
      opponent: '',
      venue: '',
      homeAway: 'none',
      round: 'none',
    },
  });

  const selectedTournamentId = form.watch('tournamentId');
  const selectedTournament = tournaments.find(t => t.id === selectedTournamentId);
  const isCup = selectedTournament?.format === 'CUP';

  const { data: bracketData } = useQuery({
    queryKey: queryKeys.tournaments.bracket(selectedTournamentId as number),
    queryFn: () => tournamentsApi.getBracket(selectedTournamentId!),
    enabled: isCup && selectedTournamentId != null,
  });

  const roundMatchCounts: Record<string, number> = {};
  if (bracketData?.rounds) {
    for (const r of bracketData.rounds) {
      roundMatchCounts[r.roundName] = r.matches.length;
    }
  }

  const isRoundAtCapacity = (round: string): boolean => {
    const capacity = CUP_ROUND_CAPACITY[round as CupRound];
    if (capacity == null) return false;
    const currentCount = roundMatchCounts[round] ?? 0;
    // When editing, if the match is already in this round, don't count it against capacity
    const adjustment = isEdit && editingMatch?.round === round ? 1 : 0;
    return currentCount - adjustment >= capacity;
  };

  // Populate form when editing — open in deps ensures reset fires on re-open (CLAUDE.md)
  useEffect(() => {
    if (editingMatch) {
      form.reset({
        tournamentId: editingMatch.tournamentId,
        matchDate: editingMatch.matchDate ?? '',
        opponent: editingMatch.opponent,
        venue: editingMatch.venue ?? '',
        homeAway: (editingMatch.homeAway as 'HOME' | 'AWAY' | null) ?? 'none',
        round: (editingMatch.round as CupRound | null) ?? 'none',
      });
    } else {
      form.reset({
        tournamentId: undefined,
        matchDate: '',
        opponent: '',
        venue: '',
        homeAway: 'none',
        round: 'none',
      });
    }
  }, [open, editingMatch, form]);

  const onSubmit = async (values: MatchFormValues) => {
    // Normalize empty strings to null for optional fields
    const dto = {
      tournamentId: values.tournamentId,
      matchDate: values.matchDate,
      opponent: values.opponent,
      venue: values.venue === '' ? null : (values.venue ?? null),
      homeAway: (values.homeAway === 'none' || values.homeAway == null ? null : values.homeAway) as 'HOME' | 'AWAY' | null,
      round: isCup ? (values.round === 'none' || !values.round ? null : values.round as CupRound) : null,
    };

    try {
      if (isEdit && editingMatch) {
        const { tournamentId: _tid, ...updateDto } = dto;
        await updateMutation.mutateAsync({
          id: editingMatch.id,
          dto: updateDto,
          tournamentId: editingMatch.tournamentId ?? dto.tournamentId,
        });
      } else {
        await createMutation.mutateAsync({ dto, tournamentId: dto.tournamentId });
      }
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save match';
      form.setError('root', { message });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Match' : 'Add Match'}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

            {form.formState.errors.root && (
              <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
            )}

            <FormField
              control={form.control}
              name="tournamentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tournament</FormLabel>
                  <Select
                    onValueChange={(val) => field.onChange(Number(val))}
                    value={field.value != null ? String(field.value) : ''}
                    disabled={isEdit}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select tournament" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tournaments.map((t) => (
                        <SelectItem key={t.id} value={String(t.id)}>
                          {t.name}{t.season ? ` — ${t.season}` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="matchDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Match Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="opponent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opponent</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. FC Rivals" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="venue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Venue (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. City Stadium" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="homeAway"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Home / Away (optional)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value ?? 'none'}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">—</SelectItem>
                      <SelectItem value="HOME">Home</SelectItem>
                      <SelectItem value="AWAY">Away</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isCup && (
              <FormField
                control={form.control}
                name="round"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Round (optional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? 'none'}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select round..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">—</SelectItem>
                        {CUP_ROUNDS.map(r => (
                          <SelectItem key={r} value={r} disabled={isRoundAtCapacity(r)}>
                            {CUP_ROUND_LABELS[r]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : isEdit ? 'Save changes' : 'Add match'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
