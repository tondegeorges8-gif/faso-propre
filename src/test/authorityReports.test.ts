import { describe, expect, it } from 'vitest';
import { filterAuthorityReports, type AuthorityReport } from '@/lib/authorityReports';

function report(overrides: Partial<AuthorityReport>): AuthorityReport {
  return {
    id: crypto.randomUUID(),
    category: 'ONEA',
    subcategory: "Fuite d'eau",
    ville: 'Ouagadougou',
    arrondissement: null,
    secteur: null,
    quartier: 'Zone 1',
    sous_quartier: null,
    adresse: null,
    repere: null,
    description: 'Fuite importante sur la voie',
    photo_url: null,
    photos: [],
    audio_url: null,
    audio_urls: [],
    latitude: 12.37,
    longitude: -1.52,
    status: 'PENDING',
    urgence: 'Normale',
    nom_complet: 'Awa Compaoré',
    created_at: '2026-11-29T12:00:00Z',
    updated_at: '2026-11-29T12:00:00Z',
    ...overrides,
  };
}

const filters = { service: 'all', status: 'all', query: '' };

describe('Authority report filters', () => {
  it('limits every result to the agent institution', () => {
    const rows = [report({ category: 'ONEA' }), report({ category: 'SONABEL' })];
    expect(filterAuthorityReports(rows, { ...filters, accessibleInstitution: 'ONEA' }).map(row => row.category)).toEqual(['ONEA']);
  });

  it('filters the selected service', () => {
    const rows = [report({ category: 'MAIRIE' }), report({ category: 'ONEA' })];
    expect(filterAuthorityReports(rows, { ...filters, service: 'MAIRIE' }).map(row => row.category)).toEqual(['MAIRIE']);
  });

  it.each(['PENDING', 'IN_PROGRESS', 'RESOLVED'])('filters the requested status %s', status => {
    const rows = [report({ status: 'PENDING' }), report({ status: 'IN_PROGRESS' }), report({ status: 'RESOLVED' })];
    expect(filterAuthorityReports(rows, { ...filters, status })).toHaveLength(1);
    expect(filterAuthorityReports(rows, { ...filters, status })[0].status).toBe(status);
  });

  it('searches by keyword or neighborhood without case sensitivity', () => {
    const rows = [report({ quartier: 'Zone 1' }), report({ quartier: 'Dassasgho', description: 'Poteau endommagé' })];
    expect(filterAuthorityReports(rows, { ...filters, query: 'zone 1' })).toHaveLength(1);
    expect(filterAuthorityReports(rows, { ...filters, query: 'POTEAU' })[0].quartier).toBe('Dassasgho');
  });
});
