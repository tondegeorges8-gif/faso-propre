import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { INSTITUTIONS, REPORT_STATUSES } from '@/data/institutions';
import { History, Loader2, MapPin, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type Filter = 'ALL' | 'IN_PROGRESS' | 'PENDING' | 'REJECTED';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'ALL', label: 'Total' },
  { id: 'IN_PROGRESS', label: 'En cours' },
  { id: 'PENDING', label: 'En attente' },
  { id: 'REJECTED', label: 'Refusés' },
];

const ProfileHistory: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('ALL');

  const { data = [], isLoading } = useQuery({
    queryKey: ['profile-history', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('signalements')
        .select('id, category, subcategory, ville, quartier, status, created_at')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const count = (f: Filter) => (f === 'ALL' ? data.length : data.filter(r => r.status === f).length);
  const list = filter === 'ALL' ? data : data.filter(r => r.status === filter);

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <History size={20} className="text-primary" /> Historique
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {FILTERS.map(f => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                'rounded-lg border p-3 text-center transition-colors',
                filter === f.id ? 'border-primary bg-primary/10' : 'bg-muted/40 hover:bg-muted'
              )}
            >
              <p className="text-2xl font-bold">{count(f.id)}</p>
              <p className="text-xs text-muted-foreground">{f.label}</p>
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-6"><Loader2 className="animate-spin text-primary" /></div>
        ) : list.length === 0 ? (
          <p className="text-sm text-center text-muted-foreground py-4">Aucun signalement dans cette catégorie.</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {list.map(r => {
              const st = REPORT_STATUSES[r.status as keyof typeof REPORT_STATUSES];
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => navigate('/reports')}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/50"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{INSTITUTIONS[r.category]?.nom ?? r.category}</p>
                      <p className="text-xs text-muted-foreground truncate">{r.subcategory}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin size={12} />{[r.quartier, r.ville].filter(Boolean).join(', ')} · {new Date(r.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <span className="text-xs whitespace-nowrap">{st ? `${st.emoji} ${st.label}` : r.status}</span>
                    <ChevronRight size={16} className="text-muted-foreground" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfileHistory;
