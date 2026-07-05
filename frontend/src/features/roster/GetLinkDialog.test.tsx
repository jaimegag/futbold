import * as React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GetLinkDialog } from './GetLinkDialog';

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

const mockPlayerViewApi = playerViewApi as unknown as {
  getExistingToken: ReturnType<typeof vi.fn>;
  generateToken: ReturnType<typeof vi.fn>;
};

const PLAYER = { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null };

function renderDialog(player: typeof PLAYER | null = PLAYER) {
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
