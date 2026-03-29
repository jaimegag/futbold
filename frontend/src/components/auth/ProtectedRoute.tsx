import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null; // D-07: blank screen, no spinner
  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
}
