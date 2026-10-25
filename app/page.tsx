'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { MapPin, FileText, Wand2, Rocket, FolderCog, ChevronRight, Briefcase, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { loadState, saveState, createProfile } from '@/lib/storage';
import { LocationStep } from '@/components/steps/LocationStep';
import { CvStep } from '@/components/steps/CvStep';
import { NormalizeStep } from '@/components/steps/NormalizeStep';
import { CockpitStep } from '@/components/steps/CockpitStep';
import { ProfilesStep } from '@/components/steps/ProfilesStep';
import type { AppState, LocationState, CvProfile, JobVariant, ClickRecord, PlatformId, SearchProfile } from '@/lib/types';

const STEPS = [
  { id: 0, label: 'Localisation', icon: MapPin, desc: 'Ville, rayon & mobilité' },
  { id: 1, label: 'CV & IA', icon: FileText, desc: 'Analyse et variantes' },
  { id: 2, label: 'Anti-bruit', icon: Wand2, desc: 'Normalisation & filtres' },
  { id: 3, label: 'Cockpit', icon: Rocket, desc: 'Lancement multi-plateformes' },
  { id: 4, label: 'Profils', icon: FolderCog, desc: 'Sauvegarde & gestion' },
] as const;

export default function Home() {
  const [state, setState] = useState<AppState | null>(null);
  const [step, setStep] = useState(0);
  const [exactMatch, setExactMatch] = useState(true);

  useEffect(() => {
    setState(loadState());
  }, []);

  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  const activeProfile: SearchProfile | null = useMemo(() => {
    if (!state) return null;
    return state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0] ?? null;
  }, [state]);

  const updateProfile = useCallback((id: string, patch: Partial<SearchProfile>) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      };
    });
  }, []);

  const onLocationChange = useCallback((loc: LocationState) => {
    if (activeProfile) updateProfile(activeProfile.id, { location: loc });
  }, [activeProfile, updateProfile]);

  const onCvsChange = useCallback((cvs: CvProfile[]) => {
    if (activeProfile) updateProfile(activeProfile.id, { cvs });
  }, [activeProfile, updateProfile]);

  const onVariantsChange = useCallback((variants: JobVariant[]) => {
    if (activeProfile) updateProfile(activeProfile.id, { variants });
  }, [activeProfile, updateProfile]);

  const onPlatformOpened = useCallback((variantId: string, platformId: PlatformId) => {
    if (!activeProfile) return;
    const record: ClickRecord = { variantId, platformId, openedAt: new Date().toISOString() };
    const filtered = activeProfile.clicks.filter(
      (c) => !(c.variantId === variantId && c.platformId === platformId),
    );
    updateProfile(activeProfile.id, { clicks: [...filtered, record] });
  }, [activeProfile, updateProfile]);

  const createNewProfile = (name: string) => {
    const p = createProfile(name);
    setState((prev) => prev ? { profiles: [...prev.profiles, p], activeProfileId: p.id } : { profiles: [p], activeProfileId: p.id });
  };

  const switchProfile = (id: string) => setState((prev) => prev ? { ...prev, activeProfileId: id } : prev);
  const renameProfile = (id: string, name: string) => updateProfile(id, { name });
  const deleteProfile = (id: string) => {
    setState((prev) => {
      if (!prev || prev.profiles.length <= 1) return prev;
      const profiles = prev.profiles.filter((p) => p.id !== id);
      const activeProfileId = prev.activeProfileId === id ? profiles[0].id : prev.activeProfileId;
      return { profiles, activeProfileId };
    });
  };

  if (!state || !activeProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <Header profileName={activeProfile.name} profilesCount={state.profiles.length} />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <Stepper current={step} onSelect={setStep} />

        <div className="mt-8 animate-fade-in-up" key={step}>
          {step === 0 && <LocationStep state={activeProfile.location} onChange={onLocationChange} />}
          {step === 1 && (
            <CvStep
              cvs={activeProfile.cvs}
              variants={activeProfile.variants}
              onCvsChange={onCvsChange}
              onVariantsChange={onVariantsChange}
            />
          )}
          {step === 2 && (
            <NormalizeStep
              variants={activeProfile.variants}
              location={activeProfile.location}
              exactMatch={exactMatch}
              onExactMatchChange={setExactMatch}
            />
          )}
          {step === 3 && (
            <CockpitStep
              variants={activeProfile.variants}
              location={activeProfile.location}
              exactMatch={exactMatch}
              clicks={activeProfile.clicks}
              onPlatformOpened={onPlatformOpened}
            />
          )}
          {step === 4 && (
            <ProfilesStep
              profiles={state.profiles}
              activeId={state.activeProfileId}
              onSwitch={switchProfile}
              onCreate={createNewProfile}
              onRename={renameProfile}
              onDelete={deleteProfile}
            />
          )}
        </div>

        <NavFooter current={step} onPrev={() => setStep((s) => Math.max(0, s - 1))} onNext={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))} />
      </main>
    </div>
  );
}

function Header({ profileName, profilesCount }: { profileName: string; profilesCount: number }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold leading-tight">JobPilot</div>
            <div className="text-[11px] leading-tight text-muted-foreground">Cockpit de recherche d'emploi</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground sm:inline">
            Profil actif : <strong className="text-foreground">{profileName}</strong>
            {profilesCount > 1 && ` · ${profilesCount} profils`}
          </span>
          <span className="hidden items-center gap-1 text-xs text-muted-foreground md:inline-flex">
            <Shield className="h-3.5 w-3.5" /> Données locales
          </span>
        </div>
      </div>
    </header>
  );
}

function Stepper({ current, onSelect }: { current: number; onSelect: (i: number) => void }) {
  return (
    <nav className="overflow-x-auto scrollbar-thin">
      <ol className="flex min-w-max gap-2">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const active = i === current;
          const done = i < current;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                className={cn(
                  'group flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all',
                  active ? 'border-primary bg-primary/5 shadow-sm' : 'border-border bg-card hover:border-primary/40',
                )}
              >
                <span
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
                    active ? 'bg-primary text-primary-foreground' : done ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground',
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="hidden sm:block">
                  <div className="text-xs text-muted-foreground">Étape {i + 1}</div>
                  <div className={cn('text-sm font-semibold leading-tight', active && 'text-primary')}>
                    {s.label}
                  </div>
                </div>
                {i < STEPS.length - 1 && (
                  <ChevronRight className="hidden h-4 w-4 text-muted-foreground sm:block" />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function NavFooter({ current, onPrev, onNext }: { current: number; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="mt-10 flex items-center justify-between border-t pt-6">
      <Button type="button" variant="ghost" onClick={onPrev} disabled={current === 0}>
        ← Précédent
      </Button>
      <span className="text-xs text-muted-foreground">Étape {current + 1} / {STEPS.length}</span>
      <Button type="button" onClick={onNext} disabled={current === STEPS.length - 1}>
        Suivant →
      </Button>
    </div>
  );
}
