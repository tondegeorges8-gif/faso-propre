import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CalendarDays, CheckCircle2, Clock3, ExternalLink, FileImage, Inbox, Loader2, LogOut, MapPin, Mic, RefreshCw, Search, ShieldCheck, Wifi } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import SignedImage from '@/components/ui/SignedImage';
import StatusHistory from '@/components/reports/StatusHistory';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthorityAccess } from '@/hooks/useAuthorityAccess';
import { useSignedUrl } from '@/hooks/useSignedUrl';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { authorityServiceLabel, authorityStatusClass, authorityStatusLabel, AUTHORITY_SERVICES, AUTHORITY_STATUSES, filterAuthorityReports, type AuthorityReport } from '@/lib/authorityReports';
import { sendWebhook } from '@/lib/webhook';

const REPORT_COLUMNS = 'id, category, subcategory, ville, arrondissement, secteur, quartier, sous_quartier, adresse, repere, description, photo_url, photos, audio_url, audio_urls, latitude, longitude, status, urgence, nom_complet, created_at, updated_at';

function AuthorityAudio({ path }: { path: string }) {
  const url = useSignedUrl('signalements-audio', path);
  if (!url) return <p className="text-xs text-muted-foreground">Chargement du message vocal…</p>;
  return <audio src={url} controls className="h-9 w-full" aria-label="Message vocal du citoyen" />;
}

export default function AuthorityDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { institution } = useAuthorityAccess();
  const { toast } = useToast();
  const [reports, setReports] = useState<AuthorityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [service, setService] = useState('all');
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');

  const fetchReports = useCallback(async () => {
    if (!institution) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('signalements')
      .select(REPORT_COLUMNS)
      .eq('category', institution)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: 'Chargement impossible', description: 'Les signalements n’ont pas pu être récupérés.', variant: 'destructive' });
    } else {
      setReports((data ?? []) as AuthorityReport[]);
    }
    setLoading(false);
  }, [institution, toast]);

  useEffect(() => { void fetchReports(); }, [fetchReports]);

  useEffect(() => {
    if (!institution || !user) return;
    const channel = supabase
      .channel(`authority-${institution}-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'signalements', filter: `category=eq.${institution}` }, payload => {
        const inserted = payload.new as AuthorityReport;
        setReports(current => [inserted, ...current.filter(report => report.id !== inserted.id)]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'signalements', filter: `category=eq.${institution}` }, payload => {
        const updated = payload.new as AuthorityReport;
        setReports(current => current.map(report => report.id === updated.id ? updated : report));
      })
      .subscribe();

    return () => { void supabase.removeChannel(channel); };
  }, [institution, user]);

  const filteredReports = useMemo(() => filterAuthorityReports(reports, {
    service,
    status,
    query,
    accessibleInstitution: institution ?? undefined,
  }), [reports, service, status, query, institution]);

  const updateStatus = async (report: AuthorityReport, newStatus: 'IN_PROGRESS' | 'RESOLVED') => {
    setUpdatingId(report.id);
    const { data, error } = await supabase.rpc('update_authority_signalement_status', {
      _signalement_id: report.id,
      _new_status: newStatus,
    });
    setUpdatingId(null);

    if (error) {
      toast({ title: 'Mise à jour refusée', description: 'Le statut n’a pas pu être modifié.', variant: 'destructive' });
      return;
    }

    const result = data as { status: string; updated_at: string } | null;
    setReports(current => current.map(item => item.id === report.id ? {
      ...item,
      status: result?.status ?? newStatus,
      updated_at: result?.updated_at ?? new Date().toISOString(),
    } : item));
    sendWebhook('status_change', { signalement_id: report.id, new_status: newStatus, actor: 'autorite', institution });
    toast({ title: 'Statut mis à jour', description: `Le signalement est maintenant « ${authorityStatusLabel(newStatus)} ».` });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/autorites', { replace: true });
  };

  if (!institution) return null;
  const serviceName = authorityServiceLabel(institution);
  const counts = {
    pending: reports.filter(report => report.status === 'PENDING').length,
    progress: reports.filter(report => report.status === 'IN_PROGRESS').length,
    resolved: reports.filter(report => report.status === 'RESOLVED').length,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="gradient-hero text-primary-foreground shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-full bg-primary-foreground/15 p-2"><Building2 size={24} /></div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold">Espace Autorités / Agents</h1>
              <p className="truncate text-xs text-primary-foreground/80">{serviceName}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" aria-label="Se déconnecter" className="shrink-0 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" onClick={handleLogout}>
            <LogOut size={20} />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold">Gestion des signalements</h2>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><Wifi size={14} className="text-primary" /> Réception en temps réel · {serviceName}</p>
          </div>
          <Button variant="outline" onClick={() => void fetchReports()} disabled={loading}>
            <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} /> Actualiser
          </Button>
        </section>

        <section aria-label="Résumé des signalements" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card className="shadow-card"><CardContent className="p-4"><Inbox className="mb-2 text-primary" size={20} /><p className="text-2xl font-bold">{reports.length}</p><p className="text-xs text-muted-foreground">Total reçus</p></CardContent></Card>
          <Card className="shadow-card"><CardContent className="p-4"><Clock3 className="mb-2 text-status-pending" size={20} /><p className="text-2xl font-bold text-status-pending">{counts.pending}</p><p className="text-xs text-muted-foreground">Nouveaux</p></CardContent></Card>
          <Card className="shadow-card"><CardContent className="p-4"><Loader2 className="mb-2 text-status-progress" size={20} /><p className="text-2xl font-bold text-status-progress">{counts.progress}</p><p className="text-xs text-muted-foreground">En cours</p></CardContent></Card>
          <Card className="shadow-card"><CardContent className="p-4"><CheckCircle2 className="mb-2 text-status-resolved" size={20} /><p className="text-2xl font-bold text-status-resolved">{counts.resolved}</p><p className="text-xs text-muted-foreground">Résolus</p></CardContent></Card>
        </section>

        <Card className="shadow-card">
          <CardHeader className="pb-3"><CardTitle className="text-base">Filtres et recherche</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="authority-service">Service / structure</Label>
              <Select value={service} onValueChange={setService}>
                <SelectTrigger id="authority-service"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous (ma structure)</SelectItem>
                  {AUTHORITY_SERVICES.map(item => <SelectItem key={item.id} value={item.id} disabled={item.id !== institution}>{item.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="authority-status">Statut</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="authority-status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  {AUTHORITY_STATUSES.map(item => <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>)}
                  <SelectItem value="REJECTED">Rejeté</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="authority-search">Mot-clé ou quartier</Label>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input id="authority-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Ex. fuite, Zone 1…" className="pl-9" />
              </div>
            </div>
          </CardContent>
        </Card>

        <section aria-live="polite" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{filteredReports.length} signalement{filteredReports.length > 1 ? 's' : ''} affiché{filteredReports.length > 1 ? 's' : ''}</h3>
            <Badge variant="outline" className="border-primary/30 bg-primary/5 text-primary"><ShieldCheck size={12} className="mr-1" /> Accès limité à {serviceName}</Badge>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary" size={32} /></div>
          ) : filteredReports.length === 0 ? (
            <Card><CardContent className="py-12 text-center"><Inbox className="mx-auto mb-3 text-muted-foreground/40" size={42} /><p className="font-medium">Aucun signalement trouvé</p><p className="mt-1 text-sm text-muted-foreground">Modifiez les filtres ou attendez une nouvelle réception.</p></CardContent></Card>
          ) : filteredReports.map(report => {
            const photo = report.photo_url || report.photos[0] || null;
            const audio = report.audio_url || report.audio_urls[0] || null;
            const location = [report.ville, report.arrondissement, report.quartier || report.secteur, report.sous_quartier].filter(Boolean).join(' · ');
            return (
              <Card key={report.id} className="overflow-hidden shadow-card">
                <CardContent className="p-0">
                  <div className="grid md:grid-cols-[220px_1fr]">
                    <div className="flex min-h-48 items-center justify-center bg-muted/60">
                      {photo ? <SignedImage bucket="signalements-photos" path={photo} alt={`Photo du signalement ${report.subcategory}`} className="h-52 w-full object-cover md:h-full" /> : <div className="text-center text-muted-foreground"><FileImage className="mx-auto mb-2" size={34} /><p className="text-xs">Aucune photo</p></div>}
                    </div>
                    <div className="space-y-4 p-4 sm:p-5">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{authorityServiceLabel(report.category)}</p>
                          <h4 className="mt-1 text-lg font-bold">{report.subcategory}</h4>
                          <p className="mt-1 text-xs text-muted-foreground">Déclarant : {report.nom_complet}</p>
                        </div>
                        <Badge variant="outline" className={authorityStatusClass(report.status)}>{authorityStatusLabel(report.status)}</Badge>
                      </div>

                      <div className="grid gap-3 text-sm sm:grid-cols-2">
                        <div className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-primary" /><div><p>{location || 'Localisation non renseignée'}</p>{report.adresse && <p className="text-xs text-muted-foreground">{report.adresse}</p>}{report.repere && <p className="text-xs text-muted-foreground">Repère : {report.repere}</p>}</div></div>
                        <p className="flex items-start gap-2"><CalendarDays size={16} className="mt-0.5 shrink-0 text-primary" />{new Date(report.created_at).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}</p>
                      </div>

                      {report.description && <p className="rounded-lg bg-muted/50 p-3 text-sm whitespace-pre-wrap">{report.description}</p>}
                      {audio && <div className="rounded-lg bg-muted/50 p-3"><p className="mb-2 flex items-center gap-1 text-xs font-medium"><Mic size={14} className="text-primary" /> Description vocale</p><AuthorityAudio path={audio} /></div>}

                      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                        {report.latitude !== null && report.longitude !== null && <Button asChild variant="outline" size="sm"><a href={`https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=17/${report.latitude}/${report.longitude}`} target="_blank" rel="noreferrer"><MapPin size={14} className="mr-1" /> {Number(report.latitude).toFixed(5)}, {Number(report.longitude).toFixed(5)} <ExternalLink size={12} className="ml-1" /></a></Button>}
                        {report.status === 'PENDING' && <Button size="sm" disabled={updatingId === report.id} onClick={() => void updateStatus(report, 'IN_PROGRESS')}>{updatingId === report.id ? <Loader2 size={14} className="mr-1 animate-spin" /> : <Clock3 size={14} className="mr-1" />} Prendre en charge</Button>}
                        {report.status === 'IN_PROGRESS' && <Button size="sm" disabled={updatingId === report.id} onClick={() => void updateStatus(report, 'RESOLVED')}>{updatingId === report.id ? <Loader2 size={14} className="mr-1 animate-spin" /> : <CheckCircle2 size={14} className="mr-1" />} Marquer résolu</Button>}
                        <StatusHistory signalementId={report.id} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>
      </main>
    </div>
  );
}
