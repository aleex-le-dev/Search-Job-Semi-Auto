import type { Platform } from './types';

export const PLATFORMS: Platform[] = [
  { id: 'francetravail', name: 'France Travail', category: 'Incontournables', color: '#003b7a', initials: 'FT', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'hellowork', name: 'HelloWork', category: 'Incontournables', color: '#e2007a', initials: 'HW', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'indeed', name: 'Indeed France', category: 'Incontournables', color: '#2164f3', initials: 'IN', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'linkedin', name: 'LinkedIn', category: 'Incontournables', color: '#0a66c2', initials: 'LI', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'googlejobs', name: 'Google Jobs', category: 'Agrégateurs', color: '#4285f4', initials: 'GJ', supportsRemote: false, supportsRadius: false, supportsDateSort: false },
  { id: 'meteojob', name: 'Météojob', category: 'Agrégateurs', color: '#e2231a', initials: 'MJ', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'figaroemploi', name: 'Figaro Emploi', category: 'Agrégateurs', color: '#1f3a5f', initials: 'FE', supportsRemote: false, supportsRadius: true, supportsDateSort: false },
  { id: 'talentcom', name: 'Talent.com', category: 'Agrégateurs', color: '#1a9b4e', initials: 'TC', supportsRemote: true, supportsRadius: true, supportsDateSort: false },
  { id: 'jooble', name: 'Jooble', category: 'Agrégateurs', color: '#1976d2', initials: 'JB', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'monster', name: 'Monster', category: 'Agrégateurs', color: '#6e46ae', initials: 'MO', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'apec', name: 'Apec', category: 'Cadres', color: '#d0021b', initials: 'AP', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'cadremploi', name: 'Cadremploi', category: 'Cadres', color: '#003876', initials: 'CE', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'wttj', name: 'Welcome to the Jungle', category: 'Tech', color: '#00c896', initials: 'WT', supportsRemote: true, supportsRadius: true, supportsDateSort: true },
  { id: 'lesjeudis', name: 'LesJeudis', category: 'Tech', color: '#e30613', initials: 'LJ', supportsRemote: true, supportsRadius: true, supportsDateSort: false },
  { id: 'servicepublic', name: 'Choisir le service public', category: 'Public', color: '#000091', initials: 'SP', supportsRemote: false, supportsRadius: false, supportsDateSort: true },
  { id: 'adecco', name: 'Adecco', category: 'Intérim', color: '#ff6600', initials: 'AD', supportsRemote: true, supportsRadius: true, supportsDateSort: false },
  { id: 'manpower', name: 'Manpower', category: 'Intérim', color: '#ffd200', initials: 'MP', supportsRemote: true, supportsRadius: true, supportsDateSort: false },
  { id: 'randstad', name: 'Randstad', category: 'Intérim', color: '#003a70', initials: 'RS', supportsRemote: true, supportsRadius: true, supportsDateSort: false },
];

export const PLATFORMS_BY_ID: Record<string, Platform> = Object.fromEntries(
  PLATFORMS.map((p) => [p.id, p]),
);

export const PLATFORM_CATEGORIES = [
  'Incontournables',
  'Agrégateurs',
  'Cadres',
  'Tech',
  'Public',
  'Intérim',
] as const;
