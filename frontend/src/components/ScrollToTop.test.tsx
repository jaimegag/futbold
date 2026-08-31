import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { vi } from 'vitest';
import { ScrollToTop } from './ScrollToTop';

// --- Test harness pages -------------------------------------------------
// A real MemoryRouter + Routes drives ScrollToTop through real navigation
// types (PUSH/REPLACE/POP) — ScrollToTop needs no API mocks and no
// QueryClientProvider, so this is the whole harness.

function OriginPage() {
  const navigate = useNavigate();
  return (
    <div>
      <p>Origin Page</p>
      <Link to="/other">Go Other</Link>
      <Link to="/origin">Same Page</Link>
      <button onClick={() => navigate(-1)}>Go Back</button>
    </div>
  );
}

function OtherPage() {
  const navigate = useNavigate();
  return (
    <div>
      <p>Other Page</p>
      <button onClick={() => navigate('/replaced', { replace: true })}>Replace Nav</button>
      <button onClick={() => navigate(-1)}>Go Back</button>
    </div>
  );
}

function ReplacedPage() {
  return <p>Replaced Page</p>;
}

function renderHarness(initialEntries: string[] = ['/origin']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ScrollToTop />
      <Routes>
        <Route path="/origin" element={<OriginPage />} />
        <Route path="/other" element={<OtherPage />} />
        <Route path="/replaced" element={<ReplacedPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ScrollToTop (UX-12, D-01/D-02)', () => {
  beforeEach(() => {
    // jsdom does not implement window.scrollTo — stub by direct assignment,
    // matching the repo's existing idiom for a jsdom-missing scroll API
    // (Element.prototype.scrollIntoView = vi.fn() elsewhere in this repo).
    window.scrollTo = vi.fn();
    vi.clearAllMocks();
  });

  it('does not call window.scrollTo on initial mount — React Router reports POP for the first render, so the browser\'s own restore is left untouched', () => {
    renderHarness();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('calls window.scrollTo(0, 0) on a PUSH to a different pathname', async () => {
    renderHarness();
    fireEvent.click(screen.getByText('Go Other'));
    expect(await screen.findByText('Other Page')).toBeDefined();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('calls window.scrollTo(0, 0) on a PUSH to the SAME pathname the user is already on — this is the adjacency case; a pathname-keyed effect would fail it because React Router mints a fresh history-entry key even for a same-pathname PUSH', async () => {
    renderHarness();
    fireEvent.click(screen.getByText('Same Page'));
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('calls window.scrollTo(0, 0) on a REPLACE navigation', async () => {
    renderHarness();
    fireEvent.click(screen.getByText('Go Other'));
    expect(await screen.findByText('Other Page')).toBeDefined();
    (window.scrollTo as ReturnType<typeof vi.fn>).mockClear();

    fireEvent.click(screen.getByText('Replace Nav'));
    expect(await screen.findByText('Replaced Page')).toBeDefined();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('does NOT call window.scrollTo on a POP navigation (browser back) — proven non-vacuously by asserting the origin route actually reappears first; this is the branch a later refactor could silently drop, regressing back navigation app-wide, which is why this test exists at all', async () => {
    renderHarness();
    fireEvent.click(screen.getByText('Go Other'));
    expect(await screen.findByText('Other Page')).toBeDefined();
    (window.scrollTo as ReturnType<typeof vi.fn>).mockClear();

    fireEvent.click(screen.getByText('Go Back'));
    expect(await screen.findByText('Origin Page')).toBeDefined();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
