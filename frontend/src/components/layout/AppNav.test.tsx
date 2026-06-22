import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppNav } from './AppNav';

// Mock the logout mutation — AppNav uses useLogout which calls useMutation
vi.mock('@/features/auth/useAuthMutations', () => ({
  useLogout: () => ({ mutate: vi.fn(), isError: false }),
}));

// Module-level mock for useCanWrite — default to manager (canWrite = true)
// so that the existing 'Cards nav ordering' test keeps passing as before.
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => true,
}));

function renderAppNav() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <AppNav />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AppNav', () => {
  it('contains a "Cards" nav entry between "Stats" and "Import"', () => {
    renderAppNav();

    // All three nav labels must be present (desktop nav iterates NAV_ITEMS)
    const statsLinks = screen.getAllByText('Stats');
    const cardsLinks = screen.getAllByText('Cards');
    const importLinks = screen.getAllByText('Import');

    expect(statsLinks.length).toBeGreaterThanOrEqual(1);
    expect(cardsLinks.length).toBeGreaterThanOrEqual(1);
    expect(importLinks.length).toBeGreaterThanOrEqual(1);

    // Verify DOM order: the first Cards link must appear after the first Stats link
    // and before the first Import link in document order.
    const allLinks = screen.getAllByRole('link');
    const allLinkTexts = allLinks.map(l => l.textContent?.trim());

    const statsIdx = allLinkTexts.findIndex(t => t === 'Stats');
    const cardsIdx = allLinkTexts.findIndex(t => t === 'Cards');
    const importIdx = allLinkTexts.findIndex(t => t === 'Import');

    expect(statsIdx).toBeGreaterThanOrEqual(0);
    expect(cardsIdx).toBeGreaterThan(statsIdx);
    expect(importIdx).toBeGreaterThan(cardsIdx);
  });

  it('manager: shows Import nav item and no Read-only badge', () => {
    // Module-level mock returns true (manager) — no override needed
    renderAppNav();

    // Import link present (at least in desktop nav)
    expect(screen.getAllByText('Import').length).toBeGreaterThanOrEqual(1);

    // No Read-only badge
    expect(screen.queryByText('Read-only')).toBeNull();
  });
});

describe('AppNav (viewer)', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('viewer: hides Import nav item and shows Read-only badge', async () => {
    // Override useCanWrite for this test to return false (viewer)
    vi.doMock('@/hooks/useCanWrite', () => ({
      useCanWrite: () => false,
    }));

    const { AppNav: ViewerAppNav } = await import('./AppNav');

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { queryByText, getAllByText } = render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <ViewerAppNav />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    // Import link must be absent
    expect(queryByText('Import')).toBeNull();

    // Read-only badge must be present (appears in desktop + mobile = 2 instances)
    const badges = getAllByText('Read-only');
    expect(badges.length).toBeGreaterThanOrEqual(1);
  });
});
