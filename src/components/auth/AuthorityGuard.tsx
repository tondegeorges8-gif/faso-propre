import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthorityAccess } from '@/hooks/useAuthorityAccess';

export default function AuthorityGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { institution, isLoading } = useAuthorityAccess();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div role="status" aria-label="Vérification de l’accès agent" className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user || !institution) return <Navigate to="/autorites" replace />;
  return <>{children}</>;
}
