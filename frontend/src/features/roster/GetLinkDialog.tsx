import * as React from 'react';
import { useQuery, useMutation, useMutationState, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Download } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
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
import { slugify } from '@/lib/slugify';
import type { Player } from '@/types/player';

// D-05: on-screen QR edge size (px). The download rasterization scales up from this,
// so the render size and the canvas source dimensions stay in sync from one constant.
const QR_SIZE = 180;
// Guard so a QR <svg> that never fires load/error can't leave the button spinning forever.
const QR_RASTERIZE_TIMEOUT_MS = 10_000;
// SHARE-03, D-01: how long the Copy button shows "Copied" before reverting.
const COPY_FEEDBACK_TIMEOUT_MS = 2000;
// ROST-18 (D-10): shared by the generate mutation and the per-player in-flight read below.
const GENERATE_TOKEN_MUTATION_KEY = ['generate-player-token'] as const;

// WR-01: `regenerate` is true only for a request started from "Yes, regenerate".
type GenerateTokenVars = { playerId: number; gen: number; regenerate: boolean };

interface GetLinkDialogProps {
  player: Player | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GetLinkDialog({ player, open, onOpenChange }: GetLinkDialogProps) {
  const queryClient = useQueryClient();
  const [generatedToken, setGeneratedToken] = React.useState<string | null>(null);
  const [confirmRegenerate, setConfirmRegenerate] = React.useState(false);
  // SHARE-02: client-side QR of the share link (D-01..D-07). qrRef attaches to the
  // rendered <svg> (QRCodeSVG forwards ref to SVGSVGElement) so the download handler
  // can serialize it to a PNG. Local state for inline feedback — no server call, no toast.
  const qrRef = React.useRef<SVGSVGElement>(null);
  const [qrDownloading, setQrDownloading] = React.useState(false);
  const [qrError, setQrError] = React.useState<string | null>(null);
  // SHARE-03: local inline feedback for Copy, no toast (D-01, D-08).
  const [copied, setCopied] = React.useState(false);
  const [copyError, setCopyError] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const urlInputRef = React.useRef<HTMLInputElement>(null);
  // WR-01: tags each copy attempt so a write that resolves after a close, a
  // Regenerate, or a re-click can tell it has been superseded and drop its
  // result instead of writing stale feedback.
  const copyAttemptRef = React.useRef(0);
  // WR-02: pins the generation a Generate/Regenerate mutation was started under.
  // Bumped whenever the dialog closes, so a response that settles after close
  // (and possibly after the dialog reopens for a different player) can tell it
  // has been superseded and drop its token/state write instead of leaking the
  // previous player's link into the next dialog.
  const dialogGenRef = React.useRef(0);
  // WR-02 (review, phase 119): the player whose dialog session is open, or null when
  // closed. A Generate/Regenerate failure is shown in whichever session is open for
  // its player, including one reopened after the request started.
  const activePlayerIdRef = React.useRef<number | null>(null);
  const [generateError, setGenerateError] = React.useState<string | null>(null);

  // Bumps the attempt counter and clears the pending revert timer, without
  // touching `copied`/`copyError` state — used on unmount, where a setState
  // call would be pointless.
  const bumpCopyAttempt = React.useCallback(() => {
    copyAttemptRef.current += 1;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = null;
  }, []);

  // Single reset path for every site that must invalidate in-flight copy
  // feedback: dialog close, successful Regenerate, and unmount (IN-01).
  const resetCopyFeedback = React.useCallback(() => {
    bumpCopyAttempt();
    setCopied(false);
    setCopyError(null);
  }, [bumpCopyAttempt]);

  // D-09: a pending revert timer must not survive an unmount, and a write
  // that resolves after unmount must not touch state either (WR-01).
  React.useEffect(() => {
    return () => {
      bumpCopyAttempt();
    };
  }, [bumpCopyAttempt]);

  const existingTokenQuery = useQuery({
    queryKey: queryKeys.players.token(player?.id as number),
    queryFn: () => playerViewApi.getExistingToken(player!.id),
    enabled: open && player?.id != null,
    // null return (404) is a valid result — no token exists yet
  });

  const generateMutation = useMutation({
    mutationKey: GENERATE_TOKEN_MUTATION_KEY,
    mutationFn: ({ playerId }: GenerateTokenVars) => playerViewApi.generateToken(playerId),
    onSuccess: (data, { playerId, gen }) => {
      // WR-02: invalidate by the pinned player id the mutation was started for,
      // not the (possibly-stale-by-close) `player` prop.
      // ROST-18 (D-09): the promise is returned so the mutation stays pending
      // until the token refetch lands, holding "Generating..." until the link shows.
      const invalidated = queryClient.invalidateQueries({ queryKey: queryKeys.players.token(playerId) });
      // WR-02: if the dialog closed (or reopened for a different player) since
      // this mutation started, drop the token/state write — it belongs to a
      // dialog session that no longer exists.
      if (gen !== dialogGenRef.current) return invalidated;
      setGeneratedToken(data.token);
      setConfirmRegenerate(false);
      // A stale QR-download error/spinner and copy feedback from the previous
      // token must not survive into the freshly regenerated link's view.
      setQrError(null);
      setQrDownloading(false);
      resetCopyFeedback();
      return invalidated;
    },
    // WR-02 (review, phase 119): mutation-level, so it still runs after a close has
    // detached the observer. Logged always, shown only to an open session for the
    // same player.
    onError: (err, { playerId }) => {
      console.error('Generate link failed:', err);
      if (activePlayerIdRef.current === playerId) setGenerateError((err as Error).message);
    },
  });

  const startGenerate = (regenerate: boolean) => {
    setGenerateError(null);
    generateMutation.mutate({ playerId: player!.id, gen: dialogGenRef.current, regenerate });
  };

  // ROST-18 (D-09, D-10): `reset()` on close detaches the observer, so in-flight
  // state is read from the MutationCache under one shared key and filtered to this
  // player by each mutation's `playerId` variable. WR-01: the `regenerate` variable
  // tells a pending Regenerate from a first Generate.
  const inFlightTokenRequests = useMutationState({
    filters: { mutationKey: GENERATE_TOKEN_MUTATION_KEY, status: 'pending' },
    select: (m) => m.state.variables as GenerateTokenVars | undefined,
  });
  const isGenerating = player != null && inFlightTokenRequests.some((v) => v?.playerId === player.id);
  const isRegenerating =
    player != null &&
    inFlightTokenRequests.some((v) => v?.playerId === player.id && v?.regenerate === true);

  // IN-06: `reset` is bound once in MutationObserver's constructor, so its
  // identity is stable across renders and it can sit in the deps array below.
  const { reset: resetGenerate } = generateMutation;

  // WR-02 (review, phase 119): a failed token check leaves the server state unknown.
  // Offering Generate then could replace a link that already exists, so the dialog
  // shows an error instead until a reopen re-checks.
  const checkingToken =
    existingTokenQuery.isLoading || (existingTokenQuery.isError && existingTokenQuery.isFetching);
  const tokenCheckFailed = existingTokenQuery.isError && !existingTokenQuery.isFetching;

  React.useEffect(() => {
    activePlayerIdRef.current = open ? (player?.id ?? null) : null;
  }, [open, player?.id]);

  // Per CLAUDE.md: always include `open` in deps for Radix Dialog reset effects.
  // Also depend on existingTokenQuery.data so we update when the query resolves.
  React.useEffect(() => {
    if (!open) {
      // Dialog closed — reset everything. Stale QR-download and copy feedback
      // from the previous token must not survive.
      dialogGenRef.current += 1; // WR-02: supersede any in-flight generate/regenerate
      setGeneratedToken(null);
      setGenerateError(null);
      setConfirmRegenerate(false);
      setQrError(null);
      setQrDownloading(false);
      resetCopyFeedback();
      resetGenerate(); // WR-02: a stale error/data must not carry into the next open
    } else if (existingTokenQuery.data?.token) {
      // Dialog opened and server confirms a token exists — pre-populate
      setGeneratedToken(existingTokenQuery.data.token);
      // WR-01: the server's token for the open player changed (a successful
      // Regenerate produces this), so a confirm step aimed at the old link ends.
      setConfirmRegenerate(false);
    }
  }, [open, player?.id, existingTokenQuery.data, resetCopyFeedback, resetGenerate]);

  const shareUrl = generatedToken && player
    ? `${window.location.origin}/players/${player.id}?token=${generatedToken}`
    : null;

  const handleCopy = async () => {
    if (!shareUrl) return;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current); // D-08
    // WR-01: tag this attempt. If a reset (close, Regenerate, unmount) or a
    // newer click bumps the counter before the write settles, this attempt's
    // result below is dropped instead of writing stale feedback.
    const attempt = ++copyAttemptRef.current;
    try {
      // D-05: an explicit guard rather than optional chaining — `navigator.clipboard
      // ?.writeText(...)` would await `undefined`, fall into the success branch, and
      // show "Copied" for a copy that never happened.
      if (!navigator.clipboard) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(shareUrl);
      if (attempt !== copyAttemptRef.current) return; // superseded — drop this result
      setCopyError(null); // D-06: a later successful copy clears the error
      setCopied(true);
      copyTimerRef.current = setTimeout(() => setCopied(false), COPY_FEEDBACK_TIMEOUT_MS);
    } catch (err) {
      // IN-04: log before the supersession guard, so a failure that settles after
      // a close, Regenerate or re-click still leaves a diagnostic.
      console.error('Copy failed:', err);
      if (attempt !== copyAttemptRef.current) return; // superseded — drop this result
      setCopyError("Couldn't copy — select the link and copy it manually");
      setCopied(false);
      // D-04: focus first — select() alone need not focus the input, and Ctrl/⌘+C
      // copies from the focused element.
      urlInputRef.current?.focus();
      urlInputRef.current?.select();
    }
  };

  // D-02/D-03/D-06: serialize the rendered QR <svg> to a PNG and trigger a browser
  // download named `{slug}-qr.png`. Fully client-side (XMLSerializer + off-screen
  // canvas) — success criterion #3: the token never leaves the app, no third-party
  // QR/image service. Download only, no Web Share (D-02). Local-state inline feedback,
  // no toast (D-07). The download-trigger tail mirrors Phase 61's handleExport.
  const handleDownloadQr = async () => {
    if (!qrRef.current || !player) return;
    setQrDownloading(true);
    setQrError(null);
    let svgUrl: string | null = null;
    try {
      const svgData = new XMLSerializer().serializeToString(qrRef.current);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      svgUrl = URL.createObjectURL(svgBlob);

      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        // Timeout guard: if the <img> never fires load or error, reject so the
        // finally-block still clears the spinner (WR-02).
        const timer = setTimeout(
          () => reject(new Error('QR rasterize timed out')),
          QR_RASTERIZE_TIMEOUT_MS,
        );
        img.onload = () => {
          clearTimeout(timer);
          resolve();
        };
        img.onerror = () => {
          clearTimeout(timer);
          reject(new Error('Failed to rasterize QR SVG'));
        };
        img.src = svgUrl as string;
      });

      // Scale beyond the on-screen size for a crisp print asset (D-06 discretion).
      const scale = 4;
      const canvas = document.createElement('canvas');
      canvas.width = QR_SIZE * scale;
      canvas.height = QR_SIZE * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable');
      ctx.fillStyle = '#ffffff'; // D-04: solid white — no transparency artifacts on print
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob(resolve, 'image/png'),
      );
      if (!blob) throw new Error('QR download produced no image data');

      const filename = `${slugify(player.name)}-qr.png`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a); // Firefox requires the anchor be in the DOM for click() to work reliably
      a.click();
      document.body.removeChild(a);
      // Defer the revoke so the browser can begin the download before the blob URL
      // is invalidated — a synchronous revoke can truncate the file in some browsers.
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (err) {
      console.error('QR download failed:', err);
      setQrError("Couldn't download — try again");
    } finally {
      if (svgUrl) URL.revokeObjectURL(svgUrl);
      setQrDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {/* IN-05: DialogHeader is a sibling grid item of the body div below, so it
            needs the same min-w-0, and wrap-anywhere lets a single unbroken name
            break instead of widening the column (G-111-4 through the header). */}
        <DialogHeader className="min-w-0">
          {/* pr-8 clears DialogContent's absolutely-positioned close button
              (top-4 right-4); without it a player name can run under the X.
              IN-08: pl-8 below sm keeps the centred mobile title aligned with the
              description; from sm up the header is left-aligned, so pl-0. */}
          <DialogTitle className="pl-8 pr-8 sm:pl-0 wrap-anywhere">
            Player Link{player ? ` — ${player.name}` : ''}
          </DialogTitle>
          <DialogDescription>
            Share this link with the player so they can view their stats.
          </DialogDescription>
        </DialogHeader>

        {/* G-111-4: this div is DialogContent's grid item (display:grid). Without
            min-w-0 its automatic minimum is its content's min-content — the URL
            row's 200px intrinsic input plus the gap plus the 96px Copy button,
            304px — which forced the column past the 278px content box at 360px.
            Same fix as Phase 92-04. Local on purpose: components/ui/dialog.tsx
            is shared by every dialog. */}
        <div className="space-y-4 min-w-0">
          {checkingToken && !generatedToken ? (
            <p className="text-sm text-muted-foreground">Checking for existing link...</p>
          ) : tokenCheckFailed && !generatedToken ? (
            <p className="text-sm text-destructive">
              Couldn't check for an existing link — close and reopen to try again
            </p>
          ) : !generatedToken ? (
            // No token — show generate button
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                No link exists yet for this player. Generate one to share.
              </p>
              <Button
                onClick={() => startGenerate(false)}
                disabled={isGenerating}
              >
                {isGenerating ? 'Generating...' : 'Generate Link'}
              </Button>
            </div>
          ) : confirmRegenerate || isRegenerating ? (
            // Confirmation step before regenerating. WR-01: a pending Regenerate for
            // this player, possibly started before a close, shows this step and never
            // the link it will revoke.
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
                  onClick={() => startGenerate(true)}
                  disabled={isGenerating}
                >
                  {isGenerating ? 'Regenerating...' : 'Yes, regenerate'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setConfirmRegenerate(false)}
                  disabled={isGenerating}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            // Token exists — show URL + copy + regenerate
            <div className="space-y-3">
              {/* SHARE-03 D-01, D-02, D-08, UC-4: the Copy button is always labelled —
                  it swaps its icon and word for COPY_FEEDBACK_TIMEOUT_MS after a
                  successful write, and a repeat click restarts that window. The
                  input's min-w-0 lets it shrink so the 96px button never pushes the
                  row wider than the dialog, but only because the grid item above
                  also carries min-w-0 (G-111-4). */}
              <div className="flex gap-2">
                <input
                  ref={urlInputRef}
                  readOnly
                  value={shareUrl ?? ''}
                  className="flex-1 min-w-0 rounded-md border bg-muted px-3 py-1.5 text-sm font-mono text-muted-foreground select-all"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="min-w-24 shrink-0"
                  aria-live="polite"
                  onClick={handleCopy}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
              {/* SHARE-03 D-03 to D-06: a failed or unavailable clipboard shows this
                  message and selects the link for a manual copy. It stays until the
                  next action (another Copy click, a Regenerate, or closing the
                  dialog) — it never auto-hides. */}
              {copyError && (
                <p role="alert" className="text-sm text-destructive">
                  {copyError}
                </p>
              )}

              {/* SHARE-02: client-side QR of the share link (D-01) — always visible in
                  the token-exists block only, below the URL+Copy row. Plain black-on-white
                  (D-04), QR_SIZE px, ECC-M (D-05), centered. */}
              <div className="flex flex-col items-center gap-2">
                <QRCodeSVG
                  ref={qrRef}
                  value={shareUrl ?? ''}
                  size={QR_SIZE}
                  level="M"
                  // 4-module quiet zone per the QR spec — without it a printed QR
                  // (modules touching the edge) can fail to scan on paper.
                  marginSize={4}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  aria-label={`QR code for ${player?.name ?? 'player'}'s share link`}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={qrDownloading}
                  aria-busy={qrDownloading}
                  aria-live="polite"
                  onClick={handleDownloadQr}
                >
                  {qrDownloading ? (
                    <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {qrDownloading ? 'Preparing...' : 'Download QR'}
                </Button>
                {qrError && (
                  <p role="alert" className="text-sm text-destructive">
                    {qrError}
                  </p>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                disabled={qrDownloading}
                onClick={() => setConfirmRegenerate(true)}
              >
                Regenerate
              </Button>
            </div>
          )}

          {generateError && (
            <p className="text-sm text-destructive">
              {generateError}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
