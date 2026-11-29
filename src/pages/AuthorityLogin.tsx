import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Building2, Eye, EyeOff, LockKeyhole, LogIn, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthorityAccess } from '@/hooks/useAuthorityAccess';
import { supabase } from '@/integrations/supabase/client';

export default function AuthorityLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, login, isLoading: authLoading } = useAuth();
  const access = useAuthorityAccess();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');

    try {
      queryClient.clear();
      const result = await login(email.trim(), password);
      setPassword('');
      if (!result.success) {
        setError('Email ou mot de passe incorrect.');
        setSubmitting(false);
        return;
      }

      const { data, error: accessError } = await supabase.rpc('get_my_authority_institution');
      if (accessError || typeof data !== 'string') {
        setError('Ce compte n’est pas rattaché à une structure autorisée.');
        setSubmitting(false);
        return;
      }

      navigate('/autorites/tableau-de-bord', { replace: true });
    } catch {
      setPassword('');
      setSubmitting(false);
      setError('Connexion impossible. Veuillez réessayer.');
    }
  };

  if (!submitting && (authLoading || access.isLoading)) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><div role="status" aria-label="Vérification" className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  if (!submitting && access.institution) return <Navigate to="/autorites/tableau-de-bord" replace />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-lg items-center gap-3 px-4 py-4">
          <Button variant="ghost" size="icon" aria-label="Retour à l’accueil" disabled={submitting} onClick={() => navigate('/')}>
            <ArrowLeft size={20} />
          </Button>
          <div className="flex items-center gap-2">
            <Building2 size={22} className="text-primary" />
            <h1 className="text-lg font-bold">Espace Autorités / Agents</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-8">
        <div className="mb-6 flex items-start gap-3">
          <div className="rounded-full bg-primary/10 p-3 text-primary"><ShieldCheck size={28} /></div>
          <div>
            <h2 className="text-2xl font-bold">Accès sécurisé</h2>
            <p className="mt-1 text-sm text-muted-foreground">Réservé aux comptes agents rattachés à une structure partenaire.</p>
          </div>
        </div>

        {user && !access.institution && (
          <p className="mb-4 rounded-lg border border-border bg-muted/50 p-3 text-sm text-muted-foreground">
            Le compte actuellement connecté n’a pas accès à cet espace. Vous pouvez saisir les identifiants d’un compte agent.
          </p>
        )}

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Connexion agent</CardTitle>
            <CardDescription>Votre structure est vérifiée côté serveur après la connexion.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="authority-email">Email professionnel</Label>
                <Input id="authority-email" type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} disabled={submitting} placeholder="agent@structure.bf" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="authority-password">Mot de passe</Label>
                <div className="relative">
                  <Input id="authority-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} disabled={submitting} className="pr-11" />
                  <button type="button" aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPassword(value => !value)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> : <LogIn size={18} className="mr-2" />}
                {submitting ? 'Vérification…' : 'Accéder au tableau de bord'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
          <LockKeyhole size={14} /> Aucune configuration IP. L’autorisation dépend du compte et de sa structure.
        </p>
      </main>
    </div>
  );
}
