import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AuthorityDashboard from '@/pages/AuthorityDashboard';
import type { AuthorityReport } from '@/lib/authorityReports';

const state = vi.hoisted(() => ({
  order: vi.fn(),
  rpc: vi.fn(),
  channel: vi.fn(),
  removeChannel: vi.fn(),
  logout: vi.fn(),
}));

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'agent-onea' }, logout: state.logout }) }));
vi.mock('@/hooks/useAuthorityAccess', () => ({ useAuthorityAccess: () => ({ institution: 'ONEA', isAuthority: true, isLoading: false }) }));
vi.mock('@/hooks/useSignedUrl', () => ({ useSignedUrl: () => null }));
vi.mock('@/components/ui/SignedImage', () => ({ default: ({ alt }: { alt: string }) => <img alt={alt} /> }));
vi.mock('@/components/reports/StatusHistory', () => ({ default: () => <button>Historique du statut</button> }));
vi.mock('@/lib/webhook', () => ({ sendWebhook: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ order: state.order }) }) }),
    rpc: state.rpc,
    channel: state.channel,
    removeChannel: state.removeChannel,
  },
}));

const oneaReport: AuthorityReport = {
  id: '941fb1fd-b42c-4871-88dd-1ceeaddebe8c',
  category: 'ONEA',
  subcategory: "Fuite d'eau",
  ville: 'Ouagadougou',
  arrondissement: 'Arrondissement 1',
  secteur: null,
  quartier: 'Zone 1',
  sous_quartier: null,
  adresse: null,
  repere: 'Près du marché',
  description: 'Fuite importante sur la voie',
  photo_url: 'owner/photo.jpg',
  photos: [],
  audio_url: null,
  audio_urls: [],
  latitude: 12.37142,
  longitude: -1.51966,
  status: 'PENDING',
  urgence: 'Normale',
  nom_complet: 'Awa Compaoré',
  created_at: '2026-11-29T12:00:00Z',
  updated_at: '2026-11-29T12:00:00Z',
};

describe('Authority dashboard', () => {
  beforeEach(() => {
    state.order.mockReset();
    state.rpc.mockReset();
    state.channel.mockReset();
    state.order.mockResolvedValue({ data: [oneaReport], error: null });
    state.rpc.mockResolvedValue({ data: { status: 'IN_PROGRESS', updated_at: '2026-11-29T12:10:00Z' }, error: null });
    const channel = { on: vi.fn(), subscribe: vi.fn() };
    channel.on.mockReturnValue(channel);
    state.channel.mockReturnValue(channel);
  });

  it('shows report details, searches by neighborhood and changes status', async () => {
    render(<MemoryRouter><AuthorityDashboard /></MemoryRouter>);

    await screen.findByRole('heading', { name: "Fuite d'eau" });
    expect(screen.getByText('Déclarant : Awa Compaoré')).toBeInTheDocument();
    expect(screen.getByText(/Ouagadougou · Arrondissement 1 · Zone 1/)).toBeInTheDocument();
    expect(screen.getByText('Fuite importante sur la voie')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /12.37142, -1.51966/ })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Mot-clé ou quartier'), { target: { value: 'Dassasgho' } });
    expect(screen.getByText('Aucun signalement trouvé')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Mot-clé ou quartier'), { target: { value: 'zone 1' } });
    expect(screen.getByRole('heading', { name: "Fuite d'eau" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Prendre en charge' }));
    await screen.findByRole('button', { name: 'Marquer résolu' });
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith('update_authority_signalement_status', {
      _signalement_id: oneaReport.id,
      _new_status: 'IN_PROGRESS',
    }));
  });
});
