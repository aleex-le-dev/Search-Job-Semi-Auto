export type ContractType = 'CDI' | 'CDD' | 'Freelance' | 'Intérim';

export type VariantCategory =
  | 'official' // ROME / France Travail / Apec
  | 'modern' // LinkedIn / Welcome to the Jungle
  | 'keywords' // Indeed / HelloWork
  | 'adjacent'; // passerelles / reconversion

export interface JobVariant {
  id: string;
  title: string;
  category: VariantCategory;
  enabled: boolean;
}

export interface CvProfile {
  id: string;
  fileName: string;
  uploadedAt: string;
  seniority: string;
  skills: string[];
  recentRoles: string[];
  responsibilities: string[];
  summary: string;
}

export type PlatformId =
  | 'francetravail'
  | 'hellowork'
  | 'indeed'
  | 'linkedin'
  | 'googlejobs'
  | 'meteojob'
  | 'figaroemploi'
  | 'talentcom'
  | 'jooble'
  | 'monster'
  | 'apec'
  | 'cadremploi'
  | 'wttj'
  | 'lesjeudis'
  | 'servicepublic'
  | 'adecco'
  | 'manpower'
  | 'randstad';

export interface Platform {
  id: PlatformId;
  name: string;
  category: 'Incontournables' | 'Agrégateurs' | 'Cadres' | 'Tech' | 'Public' | 'Intérim';
  color: string;
  initials: string;
  supportsRemote: boolean;
  supportsRadius: boolean;
  supportsDateSort: boolean;
}

export interface LocationState {
  city: string;
  radiusKm: number;
  remote: boolean;
  contracts: ContractType[];
  excludeTerms: string[];
  enableExclusions: boolean;
  sortByDate: boolean;
  lockRadiusToHome: boolean;
}

export interface ClickRecord {
  variantId: string;
  platformId: PlatformId;
  openedAt: string;
}

export interface SearchProfile {
  id: string;
  name: string;
  createdAt: string;
  location: LocationState;
  cvs: CvProfile[];
  variants: JobVariant[];
  clicks: ClickRecord[];
}

export interface AppState {
  profiles: SearchProfile[];
  activeProfileId: string | null;
}
