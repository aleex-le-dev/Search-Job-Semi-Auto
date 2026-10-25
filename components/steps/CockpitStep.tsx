'use client';

import { useMemo, useState } from 'react';
import { Rocket, CheckCircle2, ExternalLink, Filter, Layers, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { PLATFORMS, PLATFORM_CATEGORIES } from '@/lib/platforms';
import { buildUrl } from '@/lib/url-builder';
import type { JobVariant, LocationState, PlatformId, ClickRecord } from '@/lib/types';

interface Props {
  variants: JobVariant[];
  location: LocationState;
  exactMatch: boolean;
  clicks: ClickRecord[];
  onPlatformOpened: (variantId: string, platformId: PlatformId) => void;
}

export function CockpitStep({ variants, location, exactMatch, clicks, onPlatformOpened }: Props) {
  const enabledVariants = useMemo(() => variants.filter((v) => v.enabled), [variants]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<PlatformId>>(
    () => new Set(PLATFORMS.map((p) => p.id)),
  );
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const togglePlatform = (id: PlatformId) => {
    const next = new Set(selectedPlatforms);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedPlatforms(next);
  };

  const toggleCategory = (cat: string) => {
    const ids = PLATFORMS.filter((p) => p.category === cat).map((p) => p.id);
    const allOn = ids.every((id) => selectedPlatforms.has(id));
    const next = new Set(selectedPlatforms);
    ids.forEach((id) => (allOn ? next.delete(id) : next.add(id)));
    setSelectedPlatforms(next);
  };

  const openPlatform = (variant: JobVariant, platformId: PlatformId) => {
    const url = buildUrl({ variantTitle: variant.title, location, exactMatch, platformId });
    window.open(url, '_blank', 'noopener,noreferrer');
    onPlatformOpened(variant.id, platformId);
  };

  const launchSalvo = (variant: JobVariant) => {
    selectedPlatforms.forEach((id) => {
      const url = buildUrl({ variantTitle: variant.title, location, exactMatch, platformId: id });
      window.open(url, '_blank', 'noopener,noreferrer');
      onPlatformOpened(variant.id, id);
    });
  };

  const launchAll = () => {
    enabledVariants.forEach((v) => launchSalvo(v));
  };

  const platformsToShow = categoryFilter
    ? PLATFORMS.filter((p) => p.category === categoryFilter)
    : PLATFORMS;

  const clickMap = useMemo(() => {
    const m = new Map<string, ClickRecord>();
    for (const c of clicks) m.set(`${c.variantId}:${c.platformId}`, c);
    return m;
  }, [clicks]);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Layers className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Plateformes</span>
          {PLATFORM_CATEGORIES.map((cat) => {
            const ids = PLATFORMS.filter((p) => p.category === cat).map((p) => p.id);
            const active = ids.every((id) => selectedPlatforms.has(id));
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  active ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-accent/50',
                )}
              >
                {cat}
              </button>
            );
          })}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setCategoryFilter(null)}
            className="ml-1 h-7"
          >
            <Filter className="h-3 w-3" />
            {categoryFilter ? `Vue : ${categoryFilter}` : 'Vue : toutes'}
          </Button>
        </div>
        <Button type="button" onClick={launchAll} disabled={enabledVariants.length === 0} className="gap-2">
          <Rocket className="h-4 w-4" />
          Lancer la salve complète ({enabledVariants.length})
        </Button>
      </div>

      {enabledVariants.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/30 p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Activez au moins un intitulé de poste à l'étape 2 pour générer la matrice de lancement.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {enabledVariants.map((variant) => {
            const openedCount = platformsToShow.filter((p) =>
              clickMap.has(`${variant.id}:${p.id}`),
            ).length;
            return (
              <div key={variant.id} className="rounded-xl border bg-card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{variant.title}</span>
                    <Badge variant="secondary" className="gap-1 text-[11px]">
                      <CheckCircle2 className="h-3 w-3 text-success" />
                      {openedCount}/{platformsToShow.length} consultées
                    </Badge>
                  </div>
                  <Button type="button" size="sm" onClick={() => launchSalvo(variant)} className="gap-1.5">
                    <Rocket className="h-3.5 w-3.5" />
                    Lancer la salve
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {platformsToShow.map((p) => {
                    const click = clickMap.get(`${variant.id}:${p.id}`);
                    const opened = !!click;
                    const selected = selectedPlatforms.has(p.id);
                    return (
                      <div key={p.id} className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => openPlatform(variant, p.id)}
                          className={cn(
                            'group relative flex items-center gap-2 rounded-lg border p-2 text-left transition-all hover:shadow-md',
                            opened ? 'border-success/40 bg-success/5' : 'border-border bg-background hover:border-primary/50',
                          )}
                        >
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white"
                            style={{ backgroundColor: p.color }}
                          >
                            {p.initials}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-medium">{p.name}</div>
                            {opened ? (
                              <div className="flex items-center gap-1 text-[10px] text-success">
                                <Clock className="h-2.5 w-2.5" />
                                {formatTime(click!.openedAt)}
                              </div>
                            ) : (
                              <div className="text-[10px] text-muted-foreground group-hover:text-primary">
                                Ouvrir <ExternalLink className="ml-0.5 inline h-2.5 w-2.5" />
                              </div>
                            )}
                          </div>
                          {opened && (
                            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-success text-white">
                              <CheckCircle2 className="h-3 w-3" />
                            </span>
                          )}
                        </button>
                        <label className="flex items-center gap-1.5 px-1 text-[10px] text-muted-foreground">
                          <Switch
                            checked={selected}
                            onCheckedChange={() => togglePlatform(p.id)}
                            className="scale-75"
                          />
                          Inclure
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
