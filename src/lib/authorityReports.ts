import { INSTITUTIONS } from '@/data/institutions';

export interface AuthorityReport {
  id: string;
  category: string;
  subcategory: string;
  ville: string;
  arrondissement: string | null;
  secteur: string | null;
  quartier: string | null;
  sous_quartier: string | null;
  adresse: string | null;
  repere: string | null;
  description: string | null;
  photo_url: string | null;
  photos: string[];
  audio_url: string | null;
  audio_urls: string[];
  latitude: number | null;
  longitude: number | null;
  status: string;
  urgence: string;
  nom_complet: string;
  created_at: string;
  updated_at: string;
}

export const AUTHORITY_SERVICES = [
  { id: 'MAIRIE', label: 'Mairie' },
  { id: 'VOIRIE', label: 'Voirie / Salubrité' },
  { id: 'ONEA', label: 'ONEA' },
  { id: 'SONABEL', label: 'SONABEL' },
  { id: 'ANASUR', label: 'UNASER' },
  { id: 'ONASER', label: 'ONASER' },
  { id: 'POLICE_MUN', label: 'Police municipale / nationale' },
] as const;

export const AUTHORITY_STATUSES = [
  { id: 'PENDING', label: 'Nouveau' },
  { id: 'IN_PROGRESS', label: 'En cours' },
  { id: 'RESOLVED', label: 'Résolu' },
] as const;

export function authorityServiceLabel(category: string) {
  return AUTHORITY_SERVICES.find(service => service.id === category)?.label
    ?? INSTITUTIONS[category]?.nom
    ?? category;
}

export function authorityStatusLabel(status: string) {
  if (status === 'REJECTED') return 'Rejeté';
  return AUTHORITY_STATUSES.find(item => item.id === status)?.label ?? status;
}

export function authorityStatusClass(status: string) {
  const classes: Record<string, string> = {
    PENDING: 'border-status-pending/30 bg-status-pending/10 text-status-pending',
    IN_PROGRESS: 'border-status-progress/30 bg-status-progress/10 text-status-progress',
    RESOLVED: 'border-status-resolved/30 bg-status-resolved/10 text-status-resolved',
    REJECTED: 'border-status-rejected/30 bg-status-rejected/10 text-status-rejected',
  };
  return classes[status] ?? 'border-border bg-muted text-muted-foreground';
}

interface AuthorityFilters {
  service: string;
  status: string;
  query: string;
  accessibleInstitution?: string;
}

export function filterAuthorityReports(reports: AuthorityReport[], filters: AuthorityFilters) {
  const query = filters.query.trim().toLocaleLowerCase('fr-FR');

  return reports.filter(report => {
    if (filters.accessibleInstitution && report.category !== filters.accessibleInstitution) return false;
    if (filters.service !== 'all' && report.category !== filters.service) return false;
    if (filters.status !== 'all' && report.status !== filters.status) return false;
    if (!query) return true;

    const searchable = [
      report.subcategory,
      report.description,
      report.nom_complet,
      report.ville,
      report.arrondissement,
      report.secteur,
      report.quartier,
      report.sous_quartier,
      report.adresse,
      report.repere,
      authorityServiceLabel(report.category),
    ].filter(Boolean).join(' ').toLocaleLowerCase('fr-FR');

    return searchable.includes(query);
  });
}
