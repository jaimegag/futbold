import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { authApi } from '@/api/auth';
import { ApiError } from '@/api/client';

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: null, isLoading: false, setUser: vi.fn() }),
}));
vi.mock('@/api/auth', () => ({
  authApi: { login: vi.fn() },
}));

// The server text differs from both page messages, so only the page's own string can match.
function submitAndRefuse(status: number) {
  vi.mocked(authApi.login).mockRejectedValue(new ApiError(status, 'server text'));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'admin' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginPage refused login', () => {
  it('says to try again in 15 minutes on a 429', async () => {
    submitAndRefuse(429);

    expect(
      await screen.findByText('Too many failed attempts. Try again in 15 minutes.'),
    ).toBeTruthy();
  });

  it('keeps the invalid credentials message on a 401', async () => {
    submitAndRefuse(401);

    expect(await screen.findByText('Invalid username or password.')).toBeTruthy();
  });
});
