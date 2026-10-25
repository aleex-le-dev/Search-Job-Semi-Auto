import type { ContractType, LocationState, PlatformId } from './types';
import { applyExclusions, exactMatchWrap, normalizeForQuery, stripAccents } from './normalize';

const CONTRACT_MAP: Record<ContractType, string> = {
  CDI: 'CDI',
  CDD: 'CDD',
  Freelance: 'Freelance',
  Intérim: 'Intérim',
};

interface BuildParams {
  variantTitle: string;
  location: LocationState;
  exactMatch: boolean;
  platformId: PlatformId;
}

function coreQuery(title: string, exactMatch: boolean, exclusions: string[], enableExclusions: boolean): string {
  const base = exactMatch ? exactMatchWrap(title) : normalizeForQuery(title);
  return enableExclusions ? applyExclusions(base, exclusions) : base;
}

function contractCodes(platformId: PlatformId, contracts: ContractType[]): string | null {
  if (contracts.length === 0) return null;
  switch (platformId) {
    case 'indeed': {
      // Indeed France contract filter values
      const map: Record<ContractType, string> = { CDI: 'fulltime', CDD: 'contract', Freelance: 'contract', Intérim: 'contract' };
      const seen = new Set<string>();
      for (const c of contracts) {
        const v = map[c];
        if (!seen.has(v)) seen.add(v);
      }
      return Array.from(seen)[0] ?? null;
    }
    case 'linkedin': {
      const map: Record<ContractType, string> = { CDI: 'F', CDD: 'C', Freelance: 'O', Intérim: 'T' };
      return contracts.map((c) => map[c]).join(',');
    }
    case 'francetravail': {
      const map: Record<ContractType, string> = { CDI: 'CDI', CDD: 'CDD', Freelance: 'FREELANCE', Intérim: 'INTERIM' };
      return contracts.map((c) => map[c]).join(',');
    }
    case 'hellowork': {
      const map: Record<ContractType, string> = { CDI: 'cdi', CDD: 'cdd', Freelance: 'freelance', Intérim: 'interim' };
      return contracts.map((c) => map[c]).join(',');
    }
    default:
      return null;
  }
}

export function buildUrl(params: BuildParams): string {
  const { variantTitle, location, exactMatch, platformId } = params;
  const query = coreQuery(variantTitle, exactMatch, location.excludeTerms, location.enableExclusions);
  const cityRaw = stripAccents(location.city).trim();
  const radius = location.radiusKm;
  const remote = location.remote;
  const contracts = contractCodes(platformId, location.contracts);

  switch (platformId) {
    case 'indeed': {
      const url = new URL('https://fr.indeed.com/jobs');
      url.searchParams.set('q', query);
      url.searchParams.set('l', location.city.trim());
      url.searchParams.set('radius', String(radius));
      url.searchParams.set('sort', 'date');
      if (remote) url.searchParams.set('sc', '0kf:attr(DSQF7);');
      if (contracts) url.searchParams.set('jt', contracts);
      return url.toString();
    }
    case 'francetravail': {
      const url = new URL('https://candidat.francetravail.fr/offres/recherche');
      url.searchParams.set('motsCles', query);
      url.searchParams.set('lieux', location.city.trim());
      url.searchParams.set('rayon', String(radius));
      url.searchParams.set('tri', '1');
      if (remote) url.searchParams.set('teletravail', 'true');
      if (contracts) {
        contracts.split(',').forEach((c) => url.searchParams.append('typeContrat', c));
      }
      return url.toString();
    }
    case 'hellowork': {
      const url = new URL('https://www.hellowork.com/fr-fr/emploi/recherche');
      url.searchParams.set('k', query);
      url.searchParams.set('l', location.city.trim());
      url.searchParams.set('ray', String(radius));
      url.searchParams.set('order', 'date');
      if (remote) url.searchParams.set('tt', '1');
      if (contracts) url.searchParams.append('c', contracts);
      return url.toString();
    }
    case 'linkedin': {
      const url = new URL('https://www.linkedin.com/jobs/search/');
      url.searchParams.set('keywords', query);
      url.searchParams.set('location', location.city.trim());
      url.searchParams.set('distance', String(radius));
      if (location.sortByDate) url.searchParams.set('f_TPR', 'r604800');
      if (remote) url.searchParams.set('f_WT', '2');
      if (contracts) url.searchParams.set('f_JT', contracts);
      return url.toString();
    }
    case 'apec': {
      const url = new URL('https://www.apec.fr/candidat/recherche-emploi.html');
      url.searchParams.set('motsCles', query);
      url.searchParams.set('lieux', location.city.trim());
      url.searchParams.set('tri', '1');
      if (remote) url.searchParams.set('teletravail', 'true');
      return url.toString();
    }
    case 'wttj': {
      const url = new URL('https://www.welcometothejungle.com/fr/jobs');
      url.searchParams.set('query', query);
      url.searchParams.set('aroundQuery', location.city.trim());
      url.searchParams.set('sortBy', 'most_recent');
      if (remote) url.searchParams.set('remote', 'true');
      return url.toString();
    }
    case 'googlejobs': {
      const q = `emploi ${query} ${location.city.trim()}`;
      const url = new URL('https://www.google.com/search');
      url.searchParams.set('q', q);
      url.searchParams.set('ibp', 'htl;jobs');
      return url.toString();
    }
    case 'meteojob': {
      const url = new URL('https://www.meteojob.com/jobs');
      url.searchParams.set('what', query);
      url.searchParams.set('where', location.city.trim());
      url.searchParams.set('radius', String(radius));
      if (remote) url.searchParams.set('teletravail', '1');
      return url.toString();
    }
    case 'figaroemploi': {
      const url = new URL('https://emploi.lefigaro.com/emploi/recherche');
      url.searchParams.set('kw', query);
      url.searchParams.set('loc', location.city.trim());
      if (radius) url.searchParams.set('ray', String(radius));
      return url.toString();
    }
    case 'talentcom': {
      const url = new URL('https://www.talent.com/jobs');
      url.searchParams.set('q', query);
      url.searchParams.set('l', location.city.trim());
      if (radius) url.searchParams.set('radius', String(radius));
      return url.toString();
    }
    case 'jooble': {
      const url = new URL('https://fr.jooble.org/SearchResult');
      url.searchParams.set('ukw', query);
      url.searchParams.set('location', location.city.trim());
      url.searchParams.set('date', '1');
      return url.toString();
    }
    case 'monster': {
      const url = new URL('https://www.monster.fr/emploi/recherche');
      url.searchParams.set('q', query);
      url.searchParams.set('where', location.city.trim());
      if (radius) url.searchParams.set('rad', String(radius));
      url.searchParams.set('sort', 'dt.rv.di');
      return url.toString();
    }
    case 'cadremploi': {
      const url = new URL('https://www.cadremploi.fr/emploi/recherche');
      url.searchParams.set('mots', query);
      url.searchParams.set('ville', location.city.trim());
      if (radius) url.searchParams.set('rayon', String(radius));
      return url.toString();
    }
    case 'lesjeudis': {
      const url = new URL('https://www.lesjeudis.com/recherche');
      url.searchParams.set('q', query);
      url.searchParams.set('l', location.city.trim());
      return url.toString();
    }
    case 'servicepublic': {
      const url = new URL('https://www.choisir-le-service-public.gouv.fr/offres');
      url.searchParams.set('motsCles', query);
      url.searchParams.set('lieu', location.city.trim());
      return url.toString();
    }
    case 'adecco': {
      const url = new URL('https://www.adecco.fr/emploi');
      url.searchParams.set('k', query);
      url.searchParams.set('l', location.city.trim());
      return url.toString();
    }
    case 'manpower': {
      const url = new URL('https://www.manpower.fr/offres-emploi');
      url.searchParams.set('keyword', query);
      url.searchParams.set('location', location.city.trim());
      return url.toString();
    }
    case 'randstad': {
      const url = new URL('https://www.randstad.fr/offres-demploi/');
      url.searchParams.set('q', query);
      url.searchParams.set('l', location.city.trim());
      return url.toString();
    }
    default:
      return '#';
  }
}
