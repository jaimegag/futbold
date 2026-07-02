import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { playerViewApi } from '@/api/playerView';
import { queryKeys } from '@/lib/queryKeys';
import type { Player } from '@/types/player';

interface GetLinkDialogProps {
  player: Player | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GetLinkDialog({ player, open, onOpenChange }: GetLinkDialogProps) {
  const queryClient = useQueryClient();
  const [generatedToken, setGeneratedToken] = React.useState<string | null>(null);
  const [confirmRegenerate, setConfirmRegenerate] = React.useState(false);

  const existingTokenQuery = useQuery({
    queryKey: queryKeys.players.token(player?.id as number),
    queryFn: () => playerViewApi.getExistingToken(player!.id),
    enabled: open && player?.id != null,
    // null return (404) is a valid result — no token exists yet
  });

  // Per CLAUDE.md: always include `open` in deps for Radix Dialog reset effects.
  // Also depend on existingTokenQuery.data so we update when the query resolves.
  React.useEffect(() => {
    if (!open) {
      // Dialog closed — reset everything
      setGeneratedToken(null);
      setConfirmRegenerate(false);
    } else if (existingTokenQuery.data?.token) {
      // Dialog opened and server confirms a token exists — pre-populate
      setGeneratedToken(existingTokenQuery.data.token);
    }
  }, [open, player?.id, existingTokenQuery.data]);

  const generateMutation = useMutation({
    mutationFn: () => playerViewApi.generateToken(player!.id),
    onSuccess: (data) => {
      setGeneratedToken(data.token);
      setConfirmRegenerate(false);
      queryClient.invalidateQueries({ queryKey: queryKeys.players.token(player?.id as number) });
    },
  });

  const shareUrl = generatedToken && player
    ? `${window.location.origin}/players/${player.id}?token=${generatedToken}`
    : null;

  const handleCopy = () => {
    if (shareUrl) navigator.clipboard.writeText(shareUrl);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Player Link{player ? ` — ${player.name}` : ''}
          </DialogTitle>
          <DialogDescription>
            Share this link with the player so they can view their stats.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {existingTokenQuery.isLoading && !generatedToken ? (
            <p className="text-sm text-muted-foreground">Checking for existing link...</p>
          ) : !generatedToken ? (
            // No token — show generate button
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                No link exists yet for this player. Generate one to share.
              </p>
              <Button
                onClick={() => generateMutation.mutate()}
                disabled={generateMutation.isPending}
              >
                {generateMutation.isPending ? 'Generating...' : 'Generate Link'}
              </Button>
            </div>
          ) : confirmRegenerate ? (
            // Confirmation step before regenerating
            <div className="space-y-3">
              <p className="text-sm text-destructive font-medium">
                The old link will stop working immediately.
              </p>
              <p className="text-sm text-muted-foreground">
                The player will need the new link to access their stats.
              </p>
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  onClick={() => generateMutation.mutate()}
                  disabled={generateMutation.isPending}
                >
                  {generateMutation.isPending ? 'Regenerating...' : 'Yes, regenerate'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setConfirmRegenerate(false)}
                  disabled={generateMutation.isPending}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            // Token exists — show URL + copy + regenerate
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  readOnly
                  value={shareUrl ?? ''}
                  className="flex-1 rounded-md border bg-muted px-3 py-1.5 text-sm font-mono text-muted-foreground select-all"
                />
                <Button variant="outline" size="sm" onClick={handleCopy} title="Copy link">
                  <Copy className="h-4 w-4" />
                  <span className="sr-only">Copy</span>
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmRegenerate(true)}
              >
                Regenerate
              </Button>
            </div>
          )}

          {generateMutation.error && (
            <p className="text-sm text-destructive">
              {(generateMutation.error as Error).message}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
