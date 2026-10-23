import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { onFocusSelectAll } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Form, FormField, FormControl, FormDescription, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useCreateTournament, useUpdateTournament } from './useTournamentMutations';
import type { Tournament } from '@/types/tournament';

const tournamentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  format: z.enum(['LEAGUE', 'CUP'], { error: 'Format is required' }),
  season: z
    .string()
    .regex(/^\d{4}(-\d{2})?$/, 'Season must be "YYYY" or "YYYY-YY" (e.g. "2025" or "2025-26")')
    .optional()
    .or(z.literal('')),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date')
    .optional()
    .or(z.literal('')),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date')
    .optional()
    .or(z.literal('')),
  gameDuration: z.number({ error: 'Game duration is required' })
    .int('Must be a whole number')
    .min(1, 'Min 1 minute')
    .max(120, 'Max 120 minutes'),
  squadSize: z.union([z.literal(7), z.literal(9), z.literal(11)], { error: 'Squad size is required' }),
});

type TournamentFormValues = z.infer<typeof tournamentSchema>;

interface TournamentFormProps {
  open: boolean;
  onClose: () => void;
  editingTournament?: Tournament | null;
}

export function TournamentForm({ open, onClose, editingTournament }: TournamentFormProps) {
  const isEdit = editingTournament != null;
  // Squad size is fixed once the tournament has a match (MATCH-16, D-126-05); strict true so a missing value reads unlocked
  const squadSizeLocked = editingTournament?.hasMatches === true;
  const createMutation = useCreateTournament();
  const updateMutation = useUpdateTournament();

  const form = useForm<TournamentFormValues>({
    resolver: zodResolver(tournamentSchema),
    defaultValues: { name: '', format: 'LEAGUE', season: '', startDate: '', endDate: '', gameDuration: 60, squadSize: 9 },
  });

  // Populate form when editing — open in deps ensures reset fires on re-open (CLAUDE.md)
  useEffect(() => {
    if (editingTournament) {
      form.reset({
        name: editingTournament.name,
        format: editingTournament.format,
        season: editingTournament.season ?? '',
        startDate: editingTournament.startDate ?? '',
        endDate: editingTournament.endDate ?? '',
        gameDuration: editingTournament.gameDuration ?? 90,
        squadSize: (editingTournament.squadSize ?? 7) as 7 | 9 | 11,
      });
    } else {
      form.reset({ name: '', format: 'LEAGUE', season: '', startDate: '', endDate: '', gameDuration: 90, squadSize: 9 });
    }
  }, [open, editingTournament, form]);

  const onSubmit = async (values: TournamentFormValues) => {
    // Normalize empty strings to null for optional fields
    const dto = {
      name: values.name,
      format: values.format,
      season: values.season === '' ? null : (values.season ?? null),
      startDate: values.startDate === '' ? null : (values.startDate ?? null),
      endDate: values.endDate === '' ? null : (values.endDate ?? null),
      gameDuration: values.gameDuration,
      squadSize: values.squadSize,
    };

    try {
      if (isEdit && editingTournament) {
        await updateMutation.mutateAsync({ id: editingTournament.id, dto });
      } else {
        await createMutation.mutateAsync(dto);
      }
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save tournament';
      form.setError('root', { message });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Tournament' : 'Add Tournament'}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

            {form.formState.errors.root && (
              <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
            )}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Liga Local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="format"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Format</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="LEAGUE">League</SelectItem>
                      <SelectItem value="CUP">Cup</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="season"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Season (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. 2025 or 2025-26" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date (optional)</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date (optional)</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gameDuration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Game Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      max={120}
                      placeholder="e.g. 90"
                      {...field}
                      onChange={e => field.onChange(e.target.valueAsNumber)}
                      onFocus={onFocusSelectAll}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="squadSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Squad Size</FormLabel>
                  <Select onValueChange={(v) => field.onChange(Number(v))} value={String(field.value)}>
                    <FormControl>
                      <SelectTrigger disabled={squadSizeLocked}>
                        <SelectValue placeholder="Select squad size" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="7">7 (7v7)</SelectItem>
                      <SelectItem value="9">9 (9v9)</SelectItem>
                      <SelectItem value="11">11 (11v11)</SelectItem>
                    </SelectContent>
                  </Select>
                  {squadSizeLocked && (
                    <FormDescription>
                      {/* Keep byte-identical to TournamentService.SQUAD_SIZE_FIXED_MESSAGE in the backend (D-128-10). */}
                      Squad size is fixed once matches exist — delete the matches to change it.
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : isEdit ? 'Save changes' : 'Add tournament'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
