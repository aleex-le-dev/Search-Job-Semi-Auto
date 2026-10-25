'use client';

import { Quote, Filter, Type, Eye } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { stripAccents, exactMatchWrap, applyExclusions, normalizeForQuery } from '@/lib/normalize';
import type { JobVariant, LocationState } from '@/lib/types';

interface Props {
  variants: JobVariant[];
  location: LocationState;
  exactMatch: boolean;
  onExactMatchChange: (v: boolean) => void;
}

export function NormalizeStep({ variants, location, exactMatch, onExactMatchChange }: Props) {
  const sample = variants[0]?.title ?? 'Développeur Web';

  const preview = (() => {
    let q = exactMatch ? exactMatchWrap(sample) : normalizeForQuery(sample);
    q = location.enableExclusions ? applyExclusions(q, location.excludeTerms) : q;
    return q;
  })();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Quote className="h-4 w-4 text-primary" />
            Guillemets d'exactitude
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Encadre automatiquement chaque intitulé avec des guillemets pour cibler strictement le titre du poste
              et éliminer les faux positifs sur les moteurs de recherche.
            </p>
            <Switch checked={exactMatch} onCheckedChange={onExactMatchChange} />
          </div>
          <div className="mt-3 rounded-lg bg-muted/50 p-3 font-mono text-xs">
            <span className="text-muted-foreground">Exemple : </span>
            <span className="text-foreground">{exactMatch ? exactMatchWrap(sample) : normalizeForQuery(sample)}</span>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Type className="h-4 w-4 text-primary" />
            Normalisation textuelle
          </div>
          <p className="text-sm text-muted-foreground">
            Suppression automatique des accents (<code className="rounded bg-muted px-1">développeur</code>),
            normalisation des tirets et espaces pour éviter les échecs sur les vieux moteurs.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-muted/50 p-2">
              <div className="text-muted-foreground">Original</div>
              <div className="font-medium">Ingénieur Étude & Dev</div>
            </div>
            <div className="rounded-lg bg-muted/50 p-2">
              <div className="text-muted-foreground">Normalisé</div>
              <div className="font-medium">{stripAccents('Ingénieur Étude & Dev')}</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Filter className="h-4 w-4 text-primary" />
            Filtres d'exclusion actifs
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Switch
              checked={location.enableExclusions}
              onCheckedChange={() => {}}
              disabled
            />
            <span className="text-sm text-muted-foreground">
              {location.enableExclusions ? 'Activés' : 'Désactivés'}
            </span>
            {location.excludeTerms.map((t) => (
              <Badge key={t} variant="secondary" className="gap-1">-{t}</Badge>
            ))}
            <span className="text-xs text-muted-foreground">
              (modifiable à l'étape Localisation)
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Eye className="h-4 w-4 text-primary" />
            Aperçu de la requête générée
          </div>
          <div className="rounded-lg border bg-muted/30 p-4 font-mono text-sm break-words">
            {preview}
          </div>
          <div className="mt-3 space-y-1.5">
            <PreviewRow label="Intitulé brut" value={sample} />
            <PreviewRow label="Avec exactitude" value={exactMatch ? exactMatchWrap(sample) : normalizeForQuery(sample)} />
            <PreviewRow label="Avec exclusions" value={preview} highlight />
          </div>
        </div>

        <div className="rounded-xl border bg-primary/5 p-4 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Comment ça marche</p>
          <p className="mt-1">
            Chaque intitulé validé est transformé en une requête précise puis injectée dans les règles d'URL
            spécifiques à chaque plateforme cible. Vous verrez le résultat dans le cockpit de lancement.
          </p>
        </div>
      </div>
    </div>
  );
}

function PreviewRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn('flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-xs', highlight ? 'bg-primary/10' : 'bg-muted/40')}>
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono text-foreground">{value}</span>
    </div>
  );
}
