import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AuthorityGuard from '@/components/auth/AuthorityGuard';

const state = vi.hoisted(() => ({
  auth: { user: null as { id: string } | null, isLoading: false },
  rpc: vi.fn(),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => state.auth }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: state.rpc } }));

function mount() {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={['/autorites/tableau-de-bord']}>
        <Routes>
          <Route path="/autorites" element={<div data-testid="login" />} />
          <Route path="/autorites/tableau-de-bord" element={<AuthorityGuard><div data-testid="dashboard" /></AuthorityGuard>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Authority route protection', () => {
  beforeEach(() => {
    state.auth = { user: null, isLoading: false };
    state.rpc.mockReset();
  });

  it('redirects a signed-out visitor to the agent login', async () => {
    mount();
    await screen.findByTestId('login');
    expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument();
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it('redirects a citizen without an assigned institution', async () => {
    state.auth.user = { id: 'citizen' };
    state.rpc.mockResolvedValue({ data: null, error: null });
    mount();
    await screen.findByTestId('login');
    expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument();
  });

  it('opens the dashboard only after the server returns an institution', async () => {
    state.auth.user = { id: 'agent' };
    state.rpc.mockResolvedValue({ data: 'ONEA', error: null });
    mount();
    await screen.findByTestId('dashboard');
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith('get_my_authority_institution'));
  });

  it('denies access when server verification fails', async () => {
    state.auth.user = { id: 'agent' };
    state.rpc.mockResolvedValue({ data: null, error: new Error('denied') });
    mount();
    await screen.findByTestId('login');
    expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument();
  });
});
