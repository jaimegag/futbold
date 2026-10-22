import * as React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GetLinkDialog } from './GetLinkDialog';
import { queryKeys } from '@/lib/queryKeys';

// SHARE-02: mock the QR component so we can (a) assert the exact encoded value and
// (b) still forward the ref to a real <svg> DOM node the download handler serializes.
// qrcode.react itself is third-party and tested upstream — the contract we care about
// is that GetLinkDialog passes the correct shareUrl and renders it in the right place.
vi.mock('qrcode.react', () => ({
  QRCodeSVG: React.forwardRef<
    SVGSVGElement,
    {
      value: string;
      size?: number;
      level?: string;
      marginSize?: number;
      'aria-label'?: string;
    }
  >(function MockQRCodeSVG({ value, size, level, marginSize, ...props }, ref) {
    return (
      <svg
        ref={ref}
        data-testid="share-qr"
        data-value={value}
        data-size={String(size)}
        data-level={level}
        data-margin={String(marginSize)}
        aria-label={props['aria-label']}
      />
    );
  }),
}));

// Mock the API module so no real network calls happen.
vi.mock('@/api/playerView', () => ({
  playerViewApi: {
    getExistingToken: vi.fn(),
    generateToken: vi.fn(),
  },
}));
import { playerViewApi } from '@/api/playerView';
import type { Player } from '@/types/player';

const mockPlayerViewApi = playerViewApi as unknown as {
  getExistingToken: ReturnType<typeof vi.fn>;
  generateToken: ReturnType<typeof vi.fn>;
};

const PLAYER: Player = { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, active: true, lastAppeared: null, joinedSeason: null, lastSeasonPositionMinutes: [] };

function renderDialog(player: Player | null = PLAYER) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <GetLinkDialog player={player} open onOpenChange={() => {}} />
    </QueryClientProvider>,
  );
}

// A fake Image whose `src` setter fires onload (or onerror when imageBehavior is
// 'error') on the next tick — jsdom does not decode real images, so the handler's
// `await img.onload` would otherwise hang.
let imageBehavior: 'load' | 'error' = 'load';
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_value: string) {
    setTimeout(() => {
      if (imageBehavior === 'error') this.onerror?.();
      else this.onload?.();
    }, 0);
  }
}

const fakeCtx = {
  fillStyle: '',
  fillRect: vi.fn(),
  drawImage: vi.fn(),
} as unknown as CanvasRenderingContext2D;

beforeEach(() => {
  vi.clearAllMocks();
  imageBehavior = 'load';
  vi.stubGlobal('Image', FakeImage);
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  // jsdom has no 2d canvas context or rasterization — stub both.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fakeCtx);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
    cb: BlobCallback,
  ) {
    cb(new Blob(['png-bytes'], { type: 'image/png' }));
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SHARE-02: shareable QR code', () => {
  it('renders a QR encoding the exact shareUrl when a token exists', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'abc123' });

    renderDialog();

    const qr = await screen.findByTestId('share-qr');
    expect(qr.getAttribute('data-value')).toBe(
      `${window.location.origin}/players/1?token=abc123`,
    );
    // Download control is present in the token-exists block.
    expect(
      await screen.findByRole('button', { name: /download qr/i }),
    ).toBeTruthy();
  });

  it('renders the QR at 180px, ECC-M, with a 4-module quiet zone (D-05 + scan robustness)', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'abc123' });

    renderDialog();

    const qr = await screen.findByTestId('share-qr');
    expect(qr.getAttribute('data-size')).toBe('180');
    expect(qr.getAttribute('data-level')).toBe('M');
    // Quiet zone: without a margin a printed QR (modules at the edge) can fail to scan.
    expect(qr.getAttribute('data-margin')).toBe('4');
  });

  it('does NOT render the QR in the no-token (generate) state', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue(null);

    renderDialog();

    // Generate button confirms we're in the no-token branch.
    await screen.findByRole('button', { name: /generate link/i });
    expect(screen.queryByTestId('share-qr')).toBeNull();
    expect(screen.queryByRole('button', { name: /download qr/i })).toBeNull();
  });

  it('does NOT render the QR in the regenerate-confirm state', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'abc123' });

    renderDialog();

    // QR shows first (token-exists), then Regenerate flips to the confirm branch.
    await screen.findByTestId('share-qr');
    fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));

    await screen.findByText(/old link will stop working/i);
    expect(screen.queryByTestId('share-qr')).toBeNull();
    expect(screen.queryByRole('button', { name: /download qr/i })).toBeNull();
  });

  it('downloads the QR as {slug}-qr.png via the anchor-download path', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'abc123' });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    renderDialog();

    const button = await screen.findByRole('button', { name: /download qr/i });
    fireEvent.click(button);

    await waitFor(() => expect(clickSpy).toHaveBeenCalled());
    const anchor = clickSpy.mock.instances[0] as HTMLAnchorElement;
    // D-03: slugify('Test Player') === 'test-player', suffix '-qr.png'
    expect(anchor.download).toBe('test-player-qr.png');
  });

  it('shows an inline text-destructive error and clears the spinner on download failure (D-07)', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'abc123' });
    // Force the rasterize step to fail — toBlob yields no image data.
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
      cb: BlobCallback,
    ) {
      cb(null);
    });

    renderDialog();

    const button = await screen.findByRole('button', { name: /download qr/i });
    fireEvent.click(button);

    const errorMsg = await screen.findByText(/couldn't download/i);
    expect(errorMsg.className).toContain('text-destructive');

    // Spinner clears — the button returns to its idle "Download QR" label and is enabled.
    const idleButton = (await screen.findByRole('button', {
      name: /download qr/i,
    })) as HTMLButtonElement;
    expect(idleButton.disabled).toBe(false);
  });

  it('surfaces an inline error when the QR <svg> fails to rasterize (img.onerror)', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'abc123' });
    imageBehavior = 'error'; // FakeImage fires onerror instead of onload

    renderDialog();

    const button = await screen.findByRole('button', { name: /download qr/i });
    fireEvent.click(button);

    const errorMsg = await screen.findByText(/couldn't download/i);
    expect(errorMsg.className).toContain('text-destructive');
    expect(
      (
        (await screen.findByRole('button', {
          name: /download qr/i,
        })) as HTMLButtonElement
      ).disabled,
    ).toBe(false);
  });

  it('clears a stale download error after a successful Regenerate (WR-01)', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'abc123' });
    mockPlayerViewApi.generateToken.mockResolvedValue({ token: 'xyz789' });
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
      cb: BlobCallback,
    ) {
      cb(null); // force a download failure to surface the inline error
    });

    renderDialog();

    // Trigger and confirm the download error.
    fireEvent.click(await screen.findByRole('button', { name: /download qr/i }));
    await screen.findByText(/couldn't download/i);

    // Regenerate the link — the stale error must not survive.
    fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
    fireEvent.click(await screen.findByRole('button', { name: /yes, regenerate/i }));

    await waitFor(() =>
      expect(screen.queryByText(/couldn't download/i)).toBeNull(),
    );
  });
});

describe('SHARE-03: copy link feedback', () => {
  const SHARE_URL = `${window.location.origin}/players/1?token=abc123`;
  let writeText: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'abc123' });
  });

  afterEach(() => {
    // WR-03: restore spies first, so the fake setTimeout C16's spy captured goes back,
    // then switch to the real timers, which puts the real one back.
    vi.restoreAllMocks();
    vi.useRealTimers();
    Reflect.deleteProperty(window.navigator, 'clipboard');
  });

  // Fake-timer rule for every test in this describe: find the Copy button with
  // findByRole under real timers first, then switch to fake timers. From then on
  // use flush() and synchronous getBy/queryBy only, never findBy or waitFor —
  // Testing Library's async helpers hang under vi.useFakeTimers() in this repo's
  // vitest/RTL versions (see the plan's interfaces block).
  async function flush(ms: number) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
  }

  it('C0: SHARE-03 empty edge — no Copy button and no clipboard write without a token', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue(null);

    renderDialog();

    await screen.findByRole('button', { name: /generate link/i });
    expect(screen.queryByRole('button', { name: /^cop(y|ied)$/i })).toBeNull();
    expect(writeText).not.toHaveBeenCalled();
  });

  it('C1: SHARE-03 — Copy shows a Check and Copied for 2000ms once the write resolves, then reverts (D-01, D-02, UC-1, UC-3, UC-4)', async () => {
    renderDialog();

    // Idle
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    expect(copyButton.querySelector('svg.lucide-copy')).toBeTruthy();
    expect(copyButton.children.length).toBe(1);
    expect(copyButton.classList.contains('h-8')).toBe(true);
    expect(copyButton.classList.contains('bg-background')).toBe(true);
    expect(copyButton.classList.contains('min-w-24')).toBe(true);
    expect(copyButton.classList.contains('shrink-0')).toBe(true);
    expect(copyButton.getAttribute('aria-live')).toBe('polite');
    // IN-02: no tooltip — it repeated the label and contradicted it once Copied.
    expect(copyButton.hasAttribute('title')).toBe(false);

    const textbox = screen.getByRole('textbox') as HTMLInputElement;
    expect(textbox.classList.contains('flex-1')).toBe(true);
    expect(textbox.classList.contains('min-w-0')).toBe(true);
    expect(textbox.parentElement).toBe(copyButton.parentElement);

    // Pending (UC-3): writeText resolves only when we call resolveWrite below.
    let resolveWrite: (() => void) | null = null;
    writeText.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve;
        }),
    );
    vi.useFakeTimers();
    fireEvent.click(copyButton);
    await flush(0);

    const pendingButton = screen.getByRole('button', { name: /^copy$/i });
    expect((pendingButton as HTMLButtonElement).disabled).toBe(false);
    expect(pendingButton.getAttribute('aria-busy')).toBeNull();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(SHARE_URL);
    expect(SHARE_URL).toBe(textbox.value);

    // Resolve
    await act(async () => {
      resolveWrite?.();
      await Promise.resolve();
    });

    const copiedButton = screen.getByRole('button', { name: /^copied$/i });
    expect(copiedButton.querySelector('svg.lucide-check')).toBeTruthy();
    expect(copiedButton.querySelector('svg.lucide-copy')).toBeNull();
    expect(copiedButton.children.length).toBe(1);
    expect(copiedButton.classList.contains('h-8')).toBe(true);
    expect(copiedButton.classList.contains('bg-background')).toBe(true);

    // Timer
    await flush(1999);
    expect(screen.getByRole('button', { name: /^copied$/i })).toBeTruthy();
    await flush(1);
    const revertedButton = screen.getByRole('button', { name: /^copy$/i });
    expect(revertedButton.querySelector('svg.lucide-copy')).toBeTruthy();
  });

  it('C2: D-08 — a second click while Copied shows restarts the 2000ms window', async () => {
    renderDialog();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    vi.useFakeTimers();

    fireEvent.click(copyButton);
    await flush(0);
    expect(screen.getByRole('button', { name: /^copied$/i })).toBeTruthy();

    await flush(1000);
    fireEvent.click(screen.getByRole('button', { name: /^copied$/i }));
    await flush(0);

    // 1000ms (before second click) + 1500ms = 2500ms after the first click,
    // but only 1500ms after the second — still under the 2000ms window.
    await flush(1500);
    expect(screen.getByRole('button', { name: /^copied$/i })).toBeTruthy();

    await flush(500);
    expect(screen.getByRole('button', { name: /^copy$/i })).toBeTruthy();

    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it("C3: D-03/D-04/D-06 — a rejected write shows a persistent inline alert under the URL row and selects the link", async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    writeText.mockRejectedValue(new Error('Write permission denied'));

    renderDialog();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    vi.useFakeTimers();

    fireEvent.click(copyButton);
    await flush(0);

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe("Couldn't copy — select the link and copy it manually");
    expect(alert.classList.contains('text-sm')).toBe(true);
    expect(alert.classList.contains('text-destructive')).toBe(true);
    expect(alert.classList.contains('truncate')).toBe(false);

    const textbox = screen.getByRole('textbox') as HTMLInputElement;
    expect(alert.previousElementSibling).toBe(textbox.parentElement);

    expect(screen.queryByRole('button', { name: /^copied$/i })).toBeNull();
    expect(screen.getByRole('button', { name: /^copy$/i })).toBeTruthy();

    expect(document.activeElement).toBe(textbox);
    expect(textbox.selectionStart).toBe(0);
    expect(textbox.selectionEnd).toBe(textbox.value.length);

    expect(alert.textContent).not.toContain('abc123');
    expect(consoleSpy).toHaveBeenCalled();
    for (const call of consoleSpy.mock.calls) {
      for (const arg of call) {
        expect(String(arg)).not.toContain('abc123');
      }
    }

    // D-06: no auto-hide.
    await flush(5000);
    expect(screen.getByRole('alert')).toBeTruthy();

    // A following successful click removes the alert and shows Copied.
    writeText.mockResolvedValue(undefined);
    fireEvent.click(screen.getByRole('button', { name: /^copy$/i }));
    await flush(0);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: /^copied$/i })).toBeTruthy();
  });

  it('C4: D-05 — with no navigator.clipboard, Copy shows the same alert and selection, never Copied', async () => {
    Object.defineProperty(window.navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderDialog();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    fireEvent.click(copyButton);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe("Couldn't copy — select the link and copy it manually");

    const textbox = screen.getByRole('textbox') as HTMLInputElement;
    expect(document.activeElement).toBe(textbox);
    expect(textbox.selectionStart).toBe(0);
    expect(textbox.selectionEnd).toBe(textbox.value.length);

    expect(screen.queryByRole('button', { name: /^copied$/i })).toBeNull();
    expect(consoleSpy).toHaveBeenCalled();
  });

  function renderControlled() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const result = render(
      <QueryClientProvider client={client}>
        <GetLinkDialog player={PLAYER} open onOpenChange={() => {}} />
      </QueryClientProvider>,
    );
    const setOpen = (open: boolean) =>
      result.rerender(
        <QueryClientProvider client={client}>
          <GetLinkDialog player={PLAYER} open={open} onOpenChange={() => {}} />
        </QueryClientProvider>,
      );
    return { ...result, setOpen };
  }

  it('C5: D-09 — closing the dialog clears Copied and the copy error', async () => {
    const { setOpen } = renderControlled();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    vi.useFakeTimers();

    fireEvent.click(copyButton);
    await flush(0);
    expect(screen.getByRole('button', { name: /^copied$/i })).toBeTruthy();

    setOpen(false);
    await flush(0);
    setOpen(true);
    await flush(0);
    expect(screen.getByRole('button', { name: /^copy$/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^copied$/i })).toBeNull();

    vi.spyOn(console, 'error').mockImplementation(() => {});
    writeText.mockRejectedValue(new Error('denied'));
    fireEvent.click(screen.getByRole('button', { name: /^copy$/i }));
    await flush(0);
    expect(screen.getByRole('alert')).toBeTruthy();

    setOpen(false);
    await flush(0);
    setOpen(true);
    await flush(0);
    expect(screen.getByRole('textbox')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('C6: D-09 — a successful Regenerate clears Copied and the copy error once the new link shows', async () => {
    mockPlayerViewApi.generateToken
      .mockResolvedValueOnce({ token: 'xyz789' })
      .mockResolvedValueOnce({ token: 'def456' });

    renderDialog();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    vi.useFakeTimers();

    fireEvent.click(copyButton);
    await flush(0);
    expect(screen.getByRole('button', { name: /^copied$/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'xyz789' });
    fireEvent.click(screen.getByRole('button', { name: /yes, regenerate/i }));
    await flush(100);

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('token=xyz789');
    expect(screen.getByRole('button', { name: /^copy$/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^copied$/i })).toBeNull();

    vi.spyOn(console, 'error').mockImplementation(() => {});
    writeText.mockRejectedValue(new Error('denied'));
    fireEvent.click(screen.getByRole('button', { name: /^copy$/i }));
    await flush(0);
    expect(screen.getByRole('alert')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
    mockPlayerViewApi.getExistingToken.mockResolvedValue({ token: 'def456' });
    fireEvent.click(screen.getByRole('button', { name: /yes, regenerate/i }));
    await flush(100);

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('token=def456');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('C7: WR-01 — a copy that resolves after close must not show Copied on reopen', async () => {
    const { setOpen } = renderControlled();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    vi.useFakeTimers();

    let resolveWrite: (() => void) | null = null;
    writeText.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve;
        }),
    );

    fireEvent.click(copyButton);
    await flush(0);
    // Still pending — the write has not resolved yet.
    expect(screen.getByRole('button', { name: /^copy$/i })).toBeTruthy();

    setOpen(false);
    await flush(0);
    setOpen(true);
    await flush(0);

    // The deferred write settles only now, well after the close/reopen — the
    // resolve must be dropped, not written as fresh "Copied" feedback.
    await act(async () => {
      resolveWrite?.();
      await Promise.resolve();
    });

    expect(screen.getByRole('button', { name: /^copy$/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^copied$/i })).toBeNull();
  });

  it('C8: WR-02 — a Generate that resolves after close must not write its token into a later dialog opened for a different player', async () => {
    const PLAYER_B: Player = { id: 2, name: 'Other Player', jerseyNumber: 9, photoUrl: null, active: true, lastAppeared: null, joinedSeason: null, lastSeasonPositionMinutes: [] };
    // Neither player has a link yet.
    mockPlayerViewApi.getExistingToken.mockResolvedValue(null);

    let resolveGenerate: ((value: { token: string }) => void) | null = null;
    mockPlayerViewApi.generateToken.mockImplementation(
      () =>
        new Promise<{ token: string }>((resolve) => {
          resolveGenerate = resolve;
        }),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const result = render(
      <QueryClientProvider client={client}>
        <GetLinkDialog player={PLAYER} open onOpenChange={() => {}} />
      </QueryClientProvider>,
    );
    const setProps = (player: Player | null, open: boolean) =>
      result.rerender(
        <QueryClientProvider client={client}>
          <GetLinkDialog player={player} open={open} onOpenChange={() => {}} />
        </QueryClientProvider>,
      );

    fireEvent.click(await screen.findByRole('button', { name: /generate link/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );

    // Close — mirrors RosterPage's onOpenChange, which nulls the player prop in
    // the same state update that flips open to false.
    await act(async () => {
      setProps(null, false);
    });

    // The deferred generate for A settles only now, well after the close.
    await act(async () => {
      resolveGenerate?.({ token: 'a-stale-token' });
      await Promise.resolve();
    });

    // Reopen for a different player who has no link yet.
    await act(async () => {
      setProps(PLAYER_B, true);
    });

    // B must see the no-token state, not A's leaked token.
    await screen.findByRole('button', { name: /generate link/i });
    expect(screen.queryByRole('button', { name: /^cop(y|ied)$/i })).toBeNull();
    expect(screen.queryByText(/a-stale-token/i)).toBeNull();
  });

  // G-111-4: DialogContent is display:grid with a single implicit auto column.
  // Its grid item's default min-width:auto resolved to the URL row's min-content
  // (input 200px intrinsic + gap + the 96px Copy button), which grew the column
  // past the 278px content box at 360px and pushed the button past the dialog's
  // right edge. jsdom has no layout engine, so these tests only pin which element
  // carries each class against deletion or misplacement — the layout proof is the
  // real-browser measurement recorded in 111-02-SUMMARY.md.
  it('C9: G-111-4 — the DialogContent grid item holding the URL row carries min-w-0, so the row cannot widen the dialog', async () => {
    renderDialog();

    const textbox = await screen.findByRole('textbox');
    const dialog = screen.getByRole('dialog');
    const gridItem = Array.from(dialog.children).find((child) => child.contains(textbox));

    expect(gridItem).toBeDefined();
    // The flex row (the input's direct parent) is the wrong element — min-w-0
    // there is inert while the grid item above it never constrains the column.
    expect(gridItem).not.toBe(textbox.parentElement);
    expect(gridItem?.classList.contains('min-w-0')).toBe(true);
    // The input's own min-w-0 is still needed: it is what shrinks once the grid
    // item is constrained.
    expect(textbox.classList.contains('min-w-0')).toBe(true);
  });

  it('C10: G-111-4 — the dialog title carries pr-8 so a player name wraps clear of the close button', async () => {
    renderDialog();

    const title = await screen.findByRole('heading', { name: /player link/i });
    expect(title.classList.contains('pr-8')).toBe(true);
    // IN-08: symmetric padding below sm keeps the centred title aligned with the
    // description; left padding is dropped from sm up, where the header is left-aligned.
    expect(title.classList.contains('pl-8')).toBe(true);
    expect(title.classList.contains('sm:pl-0')).toBe(true);
  });

  // IN-05: DialogHeader is a sibling grid item of the body div. Without its own
  // min-w-0, an unbroken name wider than the content box widens the shared column
  // and brings G-111-4 back through the header; wrap-anywhere lets that name break.
  it('C11: IN-05 — the header grid item carries min-w-0 and the title can break inside a word', async () => {
    renderDialog();

    const title = await screen.findByRole('heading', { name: /player link/i });
    const dialog = screen.getByRole('dialog');
    const headerItem = Array.from(dialog.children).find((child) => child.contains(title));

    expect(headerItem).toBeDefined();
    expect(headerItem).not.toBe(title);
    expect(headerItem?.classList.contains('min-w-0')).toBe(true);
    expect(title.classList.contains('wrap-anywhere')).toBe(true);
  });

  it('C12: WR-01 — a copy that rejects after close must not show the alert on reopen', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { setOpen } = renderControlled();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    vi.useFakeTimers();

    let rejectWrite: ((err: Error) => void) | null = null;
    writeText.mockImplementation(
      () =>
        new Promise<void>((_, reject) => {
          rejectWrite = reject;
        }),
    );

    fireEvent.click(copyButton);
    await flush(0);
    // Still pending — the write has not settled yet.
    expect(screen.getByRole('button', { name: /^copy$/i })).toBeTruthy();

    setOpen(false);
    await flush(0);
    setOpen(true);
    await flush(0);

    // The deferred rejection settles only now, well after the close/reopen — it
    // must be dropped, not written as a fresh alert on the reopened dialog.
    await act(async () => {
      rejectWrite?.(new Error('denied'));
      await Promise.resolve();
    });

    expect(screen.queryByRole('alert')).toBeNull();
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('C13: WR-02 resetGenerate on close — a failed Generate must not carry its error into the next open', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue(null);
    mockPlayerViewApi.generateToken.mockRejectedValueOnce(new Error('boom'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const { setOpen } = renderControlled();

    fireEvent.click(await screen.findByRole('button', { name: /generate link/i }));
    await screen.findByText(/boom/i);

    setOpen(false);
    setOpen(true);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /^generate link$/i })).toBeTruthy(),
    );
    expect(screen.queryByText(/boom/i)).toBeNull();
  });

  it("C14: WR-02 pinned-id invalidation — a deferred Generate for player A resolving after reopen for player B invalidates A's token key, not B's", async () => {
    const PLAYER_B: Player = { id: 2, name: 'Other Player', jerseyNumber: 9, photoUrl: null, active: true, lastAppeared: null, joinedSeason: null, lastSeasonPositionMinutes: [] };
    mockPlayerViewApi.getExistingToken.mockResolvedValue(null);

    let resolveGenerate: ((value: { token: string }) => void) | null = null;
    mockPlayerViewApi.generateToken.mockImplementation(
      () =>
        new Promise<{ token: string }>((resolve) => {
          resolveGenerate = resolve;
        }),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidateSpy = vi.spyOn(client, 'invalidateQueries');
    const result = render(
      <QueryClientProvider client={client}>
        <GetLinkDialog player={PLAYER} open onOpenChange={() => {}} />
      </QueryClientProvider>,
    );
    const setProps = (player: Player | null, open: boolean) =>
      result.rerender(
        <QueryClientProvider client={client}>
          <GetLinkDialog player={player} open={open} onOpenChange={() => {}} />
        </QueryClientProvider>,
      );

    fireEvent.click(await screen.findByRole('button', { name: /generate link/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );

    // Close A's dialog and reopen for B, all before A's Generate settles.
    await act(async () => {
      setProps(PLAYER_B, false);
    });
    await act(async () => {
      setProps(PLAYER_B, true);
    });

    await act(async () => {
      resolveGenerate?.({ token: 'a-token' });
      await Promise.resolve();
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.players.token(PLAYER.id),
    });
    expect(invalidateSpy).not.toHaveBeenCalledWith({
      queryKey: queryKeys.players.token(PLAYER_B.id),
    });
  });

  it('C15: IN-04 — a superseded clipboard failure still calls console.error', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let rejectWrite: ((err: Error) => void) | null = null;
    writeText.mockImplementation(
      () =>
        new Promise<void>((_, reject) => {
          rejectWrite = reject;
        }),
    );

    renderDialog();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    vi.useFakeTimers();

    fireEvent.click(copyButton);
    await flush(0);

    // A second click supersedes the first attempt (bumps copyAttemptRef).
    writeText.mockResolvedValue(undefined);
    fireEvent.click(screen.getByRole('button', { name: /^copy$/i }));
    await flush(0);

    // The first (now-superseded) attempt rejects only now.
    await act(async () => {
      rejectWrite?.(new Error('denied'));
      await Promise.resolve();
    });

    expect(consoleSpy).toHaveBeenCalledWith('Copy failed:', expect.any(Error));
    // Superseded — no alert shown despite the log.
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('C16: D-09 — unmounting while Copied shows clears the pending revert timer', async () => {
    const { unmount } = renderDialog();
    const copyButton = await screen.findByRole('button', { name: /^copy$/i });
    vi.useFakeTimers();

    // Track the exact timer id the 2000ms "Copied" revert setTimeout returns,
    // so the clearTimeout assertion below can't be satisfied by an unrelated
    // timer (e.g. React Query internals) clearing on unmount.
    const setTimeoutSpy = vi.spyOn(global, 'setTimeout');

    fireEvent.click(copyButton);
    await flush(0);
    expect(screen.getByRole('button', { name: /^copied$/i })).toBeTruthy();

    const revertCall = setTimeoutSpy.mock.results.find(
      (_, i) => setTimeoutSpy.mock.calls[i][1] === 2000,
    );
    const revertTimerId = revertCall?.value;
    expect(revertTimerId).toBeDefined();

    const clearSpy = vi.spyOn(global, 'clearTimeout');
    unmount();
    // The unmount cleanup (bumpCopyAttempt) must clear this exact timer.
    expect(clearSpy).toHaveBeenCalledWith(revertTimerId);
  });
});

// ROST-18 (D-09 to D-12): resetGenerate() on close detaches the mutation
// observer, so before the fix a same-player reopen read isPending as false and
// a second token POST could be fired while the first was still in flight.
describe('ROST-18: Get Link reopen mid-request', () => {
  const PLAYER_B: Player = { id: 2, name: 'Other Player', jerseyNumber: 9, photoUrl: null, active: true, lastAppeared: null, joinedSeason: null, lastSeasonPositionMinutes: [] };

  function renderWithProps() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const result = render(
      <QueryClientProvider client={client}>
        <GetLinkDialog player={PLAYER} open onOpenChange={() => {}} />
      </QueryClientProvider>,
    );
    const setProps = (player: Player | null, open: boolean) =>
      result.rerender(
        <QueryClientProvider client={client}>
          <GetLinkDialog player={player} open={open} onOpenChange={() => {}} />
        </QueryClientProvider>,
      );
    return { ...result, setProps };
  }

  function deferGenerate() {
    const deferred: {
      resolve: ((value: { token: string }) => void) | null;
      reject: ((reason: Error) => void) | null;
    } = { resolve: null, reject: null };
    mockPlayerViewApi.generateToken.mockImplementation(
      () =>
        new Promise<{ token: string }>((resolve, reject) => {
          deferred.resolve = resolve;
          deferred.reject = reject;
        }),
    );
    return deferred;
  }

  it('R1: a same-player reopen while its POST is in flight shows disabled "Generating...", then that request\'s link, with exactly one POST', async () => {
    let serverToken: string | null = null;
    let releaseRefetch: (() => void) | null = null;
    mockPlayerViewApi.getExistingToken.mockImplementation(() => {
      if (serverToken === null) return Promise.resolve(null);
      const token = serverToken;
      return new Promise<{ token: string }>((resolve) => {
        releaseRefetch = () => resolve({ token });
      });
    });
    const generate = deferGenerate();
    const { setProps } = renderWithProps();

    fireEvent.click(await screen.findByRole('button', { name: /^generate link$/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );

    // Close (RosterPage nulls the player in the same update), then reopen the same player.
    await act(async () => {
      setProps(null, false);
    });
    await act(async () => {
      setProps(PLAYER, true);
    });

    const generating = await screen.findByRole('button', { name: /^generating\.\.\.$/i });
    expect((generating as HTMLButtonElement).disabled).toBe(true);

    // The POST settles; its invalidation refetch is held open.
    await act(async () => {
      serverToken = 'tok-a';
      generate.resolve?.({ token: 'tok-a' });
    });
    await waitFor(() => expect(releaseRefetch).not.toBeNull());

    // Between the POST settling and the refetch landing, no enabled Generate shows.
    const stillGenerating = screen.getByRole('button', { name: /^generating\.\.\.$/i });
    expect((stillGenerating as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: /^generate link$/i })).toBeNull();

    await act(async () => {
      releaseRefetch?.();
    });

    await screen.findByRole('button', { name: /^copy$/i });
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('token=tok-a');
    expect(mockPlayerViewApi.generateToken).toHaveBeenCalledTimes(1);
  });

  it("R2: reopening for a different player while another player's POST is in flight leaves that player's Generate enabled", async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue(null);
    const generate = deferGenerate();
    const { setProps } = renderWithProps();

    fireEvent.click(await screen.findByRole('button', { name: /^generate link$/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );

    await act(async () => {
      setProps(null, false);
    });
    await act(async () => {
      setProps(PLAYER_B, true);
    });

    const generateB = await screen.findByRole('button', { name: /^generate link$/i });
    expect((generateB as HTMLButtonElement).disabled).toBe(false);

    // WR-02: A's request fails while B's dialog is open; B shows no error from it.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => {
      generate.reject?.(new Error('boom-a'));
    });
    await waitFor(() => expect(console.error).toHaveBeenCalled());
    expect(screen.queryByText(/boom-a/i)).toBeNull();
  });

  it('R3: an in-flight POST that fails after a same-player reopen returns the button to enabled "Generate Link"', async () => {
    mockPlayerViewApi.getExistingToken.mockResolvedValue(null);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const generate = deferGenerate();
    const { setProps } = renderWithProps();

    fireEvent.click(await screen.findByRole('button', { name: /^generate link$/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );

    await act(async () => {
      setProps(null, false);
    });
    await act(async () => {
      setProps(PLAYER, true);
    });

    const generating = await screen.findByRole('button', { name: /^generating\.\.\.$/i });
    expect((generating as HTMLButtonElement).disabled).toBe(true);

    await act(async () => {
      generate.reject?.(new Error('boom'));
    });

    const retry = await screen.findByRole('button', { name: /^generate link$/i });
    expect((retry as HTMLButtonElement).disabled).toBe(false);
    // WR-02: the failure is visible in the reopened session, not a silent no-op.
    expect(screen.getByText(/boom/i)).toBeTruthy();
  });

  it('R4: a same-player reopen while its Regenerate POST is in flight shows the disabled confirm step and never the old link, then the new link with no live "Yes, regenerate" and one POST', async () => {
    let serverToken = 'tok-old';
    let releaseRefetch: (() => void) | null = null;
    mockPlayerViewApi.getExistingToken.mockImplementation((id: number) => {
      if (id === PLAYER_B.id) return Promise.resolve({ token: 'tok-b' });
      if (serverToken === 'tok-old') return Promise.resolve({ token: 'tok-old' });
      const token = serverToken;
      return new Promise<{ token: string }>((resolve) => {
        releaseRefetch = () => resolve({ token });
      });
    });
    const generate = deferGenerate();
    const { setProps } = renderWithProps();

    await screen.findByRole('button', { name: /^copy$/i });
    fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
    fireEvent.click(await screen.findByRole('button', { name: /^yes, regenerate$/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );

    // B step (D-10): another player's link view stays usable while A's Regenerate is in flight.
    await act(async () => {
      setProps(null, false);
    });
    await act(async () => {
      setProps(PLAYER_B, true);
    });
    await screen.findByRole('button', { name: /^copy$/i });
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('token=tok-b');
    const regenerateB = screen.getByRole('button', { name: /^regenerate$/i });
    expect((regenerateB as HTMLButtonElement).disabled).toBe(false);

    // Reopen the same player: the confirm step holds, the old link is never offered.
    await act(async () => {
      setProps(null, false);
    });
    await act(async () => {
      setProps(PLAYER, true);
    });
    const regenerating = await screen.findByRole('button', { name: /^regenerating\.\.\.$/i });
    expect((regenerating as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: /^cancel$/i }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('button', { name: /^copy$/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /download qr/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^regenerate$/i })).toBeNull();

    // The POST settles; the token refetch is held open.
    await act(async () => {
      serverToken = 'tok-new';
      generate.resolve?.({ token: 'tok-new' });
    });
    await waitFor(() => expect(releaseRefetch).not.toBeNull());
    expect(
      (screen.getByRole('button', { name: /^regenerating\.\.\.$/i }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(screen.queryByRole('textbox')).toBeNull();

    await act(async () => {
      releaseRefetch?.();
    });

    // The refetch landed: the new link shows and no live "Yes, regenerate" remains.
    await screen.findByRole('button', { name: /^copy$/i });
    await waitFor(() =>
      expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('token=tok-new'),
    );
    expect(screen.queryByRole('button', { name: /yes, regenerate/i })).toBeNull();
    expect(mockPlayerViewApi.generateToken).toHaveBeenCalledTimes(1);
  });

  it('R5: WR-02 — a POST that succeeds after a same-player reopen but whose token refetch fails shows an error and no enabled Generate, then the link once a reopen re-checks', async () => {
    let server: 'none' | 'refetch-fails' | 'has-token' = 'none';
    mockPlayerViewApi.getExistingToken.mockImplementation(() => {
      if (server === 'none') return Promise.resolve(null);
      if (server === 'refetch-fails') return Promise.reject(new Error('network down'));
      return Promise.resolve({ token: 'tok-a' });
    });
    const generate = deferGenerate();
    const { setProps } = renderWithProps();

    fireEvent.click(await screen.findByRole('button', { name: /^generate link$/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );

    await act(async () => {
      setProps(null, false);
    });
    await act(async () => {
      setProps(PLAYER, true);
    });
    await screen.findByRole('button', { name: /^generating\.\.\.$/i });

    // The POST succeeds on the server, but the refetch that would show its link fails.
    await act(async () => {
      server = 'refetch-fails';
      generate.resolve?.({ token: 'tok-a' });
    });

    await screen.findByText(/couldn't check for an existing link/i);
    expect(screen.queryByRole('button', { name: /^generate link$/i })).toBeNull();
    expect(screen.queryByText(/no link exists yet/i)).toBeNull();
    expect(mockPlayerViewApi.generateToken).toHaveBeenCalledTimes(1);

    // A later reopen re-checks and shows the link the POST created, still with one POST.
    server = 'has-token';
    await act(async () => {
      setProps(null, false);
    });
    await act(async () => {
      setProps(PLAYER, true);
    });
    await screen.findByRole('button', { name: /^copy$/i });
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('token=tok-a');
    expect(mockPlayerViewApi.generateToken).toHaveBeenCalledTimes(1);
  });

  it('R6: WR-02 — a Regenerate that fails after a same-player reopen shows its error over the old link, and a successful retry clears it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let serverToken = 'tok-old';
    mockPlayerViewApi.getExistingToken.mockImplementation(() => Promise.resolve({ token: serverToken }));
    const generate = deferGenerate();
    const { setProps } = renderWithProps();

    await screen.findByRole('button', { name: /^copy$/i });
    fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
    fireEvent.click(await screen.findByRole('button', { name: /^yes, regenerate$/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );

    await act(async () => {
      setProps(null, false);
    });
    await act(async () => {
      setProps(PLAYER, true);
    });
    await screen.findByRole('button', { name: /^regenerating\.\.\.$/i });

    // The Regenerate fails: the old link is still valid, so it shows, with the error.
    await act(async () => {
      generate.reject?.(new Error('regen-failed'));
    });
    await screen.findByText(/regen-failed/i);
    await screen.findByRole('button', { name: /^copy$/i });
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('token=tok-old');

    // Retrying and succeeding clears the earlier error.
    mockPlayerViewApi.generateToken.mockImplementation(() => {
      serverToken = 'tok-new';
      return Promise.resolve({ token: 'tok-new' });
    });
    fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
    fireEvent.click(await screen.findByRole('button', { name: /^yes, regenerate$/i }));
    await waitFor(() =>
      expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('token=tok-new'),
    );
    expect(screen.queryByText(/regen-failed/i)).toBeNull();
  });

  it('R7: UC E4 (TEST-28) — a Regenerate that fails in the same session keeps the confirm step with "Yes, regenerate" and "Cancel" re-enabled and the error shown, never the link view', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockPlayerViewApi.getExistingToken.mockImplementation(() => Promise.resolve({ token: 'tok-old' }));
    const generate = deferGenerate();
    renderWithProps();

    await screen.findByRole('button', { name: /^copy$/i });
    fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
    fireEvent.click(await screen.findByRole('button', { name: /^yes, regenerate$/i }));
    await waitFor(() =>
      expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id),
    );
    // The pending confirm step: the dialog stays open, no close or reopen (no setProps).
    await screen.findByRole('button', { name: /^regenerating\.\.\.$/i });

    await act(async () => {
      generate.reject?.(new Error('regen-failed'));
    });
    await screen.findByText(/regen-failed/i);

    // Still on the confirm step, with both buttons usable again.
    await waitFor(() => {
      const yes = screen.getByRole('button', { name: /^yes, regenerate$/i });
      expect((yes as HTMLButtonElement).disabled).toBe(false);
    });
    expect(
      (screen.getByRole('button', { name: /^cancel$/i }) as HTMLButtonElement).disabled,
    ).toBe(false);
    expect(screen.getByText('The old link will stop working immediately.')).toBeTruthy();
    // The link view is not shown, and only the one POST was made.
    expect(screen.queryByRole('button', { name: /^copy$/i })).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(mockPlayerViewApi.generateToken).toHaveBeenCalledTimes(1);
  });
});
