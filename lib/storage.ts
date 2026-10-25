import type { AppState, SearchProfile, LocationState } from './types';
import { generateId } from './cv';

const STORAGE_KEY = 'jobpilot.state.v1';

export function defaultLocation(): LocationState {
  return {
    city: '',
    radiusKm: 20,
    remote: false,
    contracts: ['CDI'],
    excludeTerms: ['stage', 'alternance'],
    enableExclusions: true,
    sortByDate: true,
    lockRadiusToHome: true,
  };
}

export function createProfile(name: string): SearchProfile {
  return {
    id: generateId(),
    name,
    createdAt: new Date().toISOString(),
    location: defaultLocation(),
    cvs: [],
    variants: [],
    clicks: [],
  };
}

export function defaultState(): AppState {
  const profile = createProfile('Profil principal');
  return { profiles: [profile], activeProfileId: profile.id };
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.profiles || parsed.profiles.length === 0) return defaultState();
    if (!parsed.activeProfileId || !parsed.profiles.find((p) => p.id === parsed.activeProfileId)) {
      parsed.activeProfileId = parsed.profiles[0].id;
    }
    return parsed;
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}
