import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { INSTITUTIONS, type InstitutionId } from '@/data/institutions';
import { supabase } from '@/integrations/supabase/client';

export function useAuthorityAccess() {
  const { user, isLoading: authLoading } = useAuth();
  const access = useQuery({
    queryKey: ['authority-access', user?.id],
    enabled: Boolean(user) && !authLoading,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_my_authority_institution');
      if (error) throw error;
      return typeof data === 'string' && data in INSTITUTIONS ? data as InstitutionId : null;
    },
    retry: false,
    staleTime: 0,
  });

  const isLoading = authLoading || (Boolean(user) && (access.isPending || access.isFetching));
  const institution = !isLoading && !access.isError ? access.data ?? null : null;

  return {
    institution,
    isAuthority: Boolean(institution),
    isLoading,
  };
}
