import { useAuth } from '@/hooks/useAuth';

/**
 * Returns true when the current user has write access (ROLE_MANAGER).
 * Returns false for ROLE_VIEWER or when role is absent/unknown — fail-safe
 * read-only (least privilege). This is the single write-gating primitive;
 * components never inspect user.role directly.
 */
export function useCanWrite(): boolean {
  const { user } = useAuth();
  return user?.role === 'MANAGER';
}
