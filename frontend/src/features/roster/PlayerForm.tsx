import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { onFocusSelectAll } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Form, FormField, FormControl, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PositionBadge } from './PositionBadge';
import { useCreatePlayer, useUpdatePlayer, useUploadPhoto } from './usePlayerMutations';
import type { Player } from '@/types/player';

const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'] as const;

// Use z.number() (not z.coerce.number()) so the Zod v4 input type stays `number`,
// which satisfies react-hook-form's FieldValues constraint. The HTML input uses
// valueAsNumber so the browser already produces a number before validation.
const playerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  jerseyNumber: z.number({ error: 'Jersey number is required' }).int().min(1, 'Min 1').max(99, 'Max 99'),
  positions: z.array(z.string()).min(1, 'Select at least one position'),
});

type PlayerFormValues = z.infer<typeof playerSchema>;

interface PlayerFormProps {
  open: boolean;
  onClose: () => void;
  editingPlayer?: Player | null;
}

export function PlayerForm({ open, onClose, editingPlayer }: PlayerFormProps) {
  const isEdit = editingPlayer != null;
  const createMutation = useCreatePlayer();
  const updateMutation = useUpdatePlayer();
  const uploadPhotoMutation = useUploadPhoto();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<PlayerFormValues>({
    resolver: zodResolver(playerSchema),
    defaultValues: { name: '', jerseyNumber: NaN, positions: [] },
  });

  // Populate form when editing
  useEffect(() => {
    if (editingPlayer) {
      form.reset({
        name: editingPlayer.name,
        jerseyNumber: editingPlayer.jerseyNumber,
        positions: editingPlayer.positions,
      });
    } else {
      form.reset({ name: '', jerseyNumber: NaN, positions: [] });
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [open, editingPlayer, form]);

  const togglePosition = (pos: string, current: string[]) => {
    return current.includes(pos)
      ? current.filter(p => p !== pos)
      : [...current, pos];
  };

  const onSubmit = async (values: PlayerFormValues) => {
    try {
      let savedPlayer: Player;
      if (isEdit && editingPlayer) {
        savedPlayer = await updateMutation.mutateAsync({ id: editingPlayer.id, dto: values });
      } else {
        savedPlayer = await createMutation.mutateAsync(values);
      }

      // Upload photo if a file was selected
      const file = fileInputRef.current?.files?.[0];
      if (file && savedPlayer?.id) {
        await uploadPhotoMutation.mutateAsync({ id: savedPlayer.id, file });
      }

      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save player';
      form.setError('root', { message });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending || uploadPhotoMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Player' : 'Add Player'}</DialogTitle>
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
                  <FormControl><Input placeholder="e.g. John Garcia" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="jerseyNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jersey Number</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      max={99}
                      placeholder="e.g. 9"
                      {...field}
                      value={Number.isNaN(field.value) ? '' : field.value}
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
              name="positions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Main positions</FormLabel>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {POSITIONS.map(pos => {
                      const isSelected = field.value.includes(pos);
                      return (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => field.onChange(togglePosition(pos, field.value))}
                          className={`focus:outline-none rounded transition-opacity ${isSelected ? '' : 'opacity-40 hover:opacity-70'}`}
                          aria-pressed={isSelected}
                        >
                          <PositionBadge position={pos} selected={isSelected} />
                        </button>
                      );
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Photo upload — only inside form, not quick-click from table (per CONTEXT.md) */}
            <div className="space-y-1">
              <FormLabel>Photo (optional)</FormLabel>
              <Input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="cursor-pointer"
              />
              <p className="text-xs text-muted-foreground">Max 5MB. Displayed as a circle.</p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : isEdit ? 'Save changes' : 'Add player'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
