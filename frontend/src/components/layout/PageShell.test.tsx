import { render, screen } from '@testing-library/react';
import { PageShell, PAGE_TITLE_CLASS } from './PageShell';

describe('PageShell', () => {
  it('renders the #f8fafc page background', () => {
    const { container } = render(<PageShell title="Roster" />);

    const shell = container.firstElementChild as HTMLElement;
    expect(shell.classList.contains('bg-[#f8fafc]')).toBeTruthy();
    expect(shell.classList.contains('min-h-screen')).toBeTruthy();
  });

  it('renders the title through PAGE_TITLE_CLASS (maroon underline)', () => {
    render(<PageShell title="Roster" />);

    const heading = screen.getByRole('heading', { name: 'Roster' });
    for (const cls of PAGE_TITLE_CLASS.split(' ')) {
      expect(heading.classList.contains(cls)).toBeTruthy();
    }
  });

  it('honors a literal maxWidth prop', () => {
    const { container } = render(<PageShell title="Roster" maxWidth="max-w-6xl">content</PageShell>);

    const inner = (container.firstElementChild as HTMLElement).firstElementChild as HTMLElement;
    expect(inner.classList.contains('max-w-6xl')).toBeTruthy();
    expect(inner.classList.contains('max-w-5xl')).toBeFalsy();
  });

  it('defaults maxWidth to max-w-5xl when omitted', () => {
    const { container } = render(<PageShell title="Roster">content</PageShell>);

    const inner = (container.firstElementChild as HTMLElement).firstElementChild as HTMLElement;
    expect(inner.classList.contains('max-w-5xl')).toBeTruthy();
  });

  it('omits the title row entirely when neither title nor actions is supplied', () => {
    render(<PageShell>plain children</PageShell>);

    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByText('plain children')).toBeTruthy();
  });

  it('still renders the title row when only actions is supplied (no title)', () => {
    render(<PageShell actions={<button>Add player</button>} />);

    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByRole('button', { name: 'Add player' })).toBeTruthy();
  });
});
