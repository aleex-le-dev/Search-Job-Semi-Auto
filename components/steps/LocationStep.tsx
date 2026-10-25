'use client';

import { useState, useMemo, useRef } from 'react';
import { MapPin, Search, Radar, Home, Clock, Laptop, FileText, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { searchCities } from '@/lib/cities';
import type { City } from '@/lib/cities';
import type { ContractType, LocationState } from '@/lib/types';

const RADIUS_OPTIONS = [10, 20, 50, 100];
const CONTRACT_OPTIONS: ContractType[] = ['CDI', 'CDD', 'Freelance', 'Intérim'];

interface Props {
  state: LocationState;
  onChange: (s: LocationState) => void;
}

export function LocationStep({ state, onChange }: Props) {
  const [query, setQuery] = useState(state.city);
  const [open, setOpen] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const results = useMemo(() => searchCities(query, 8), [query]);

  const selectCity = (city: City) => {
    setQuery(city.name);
    setOpen(false);
    onChange({ ...state, city: city.name });
  };

  const toggleContract = (c: ContractType) => {
    const has = state.contracts.includes(c);
    onChange({
      ...state,
      contracts: has ? state.contracts.filter((x) => x !== c) : [...state.contracts, c],
    });
  };

  const toggleExclusion = (term: string) => {
    const has = state.excludeTerms.includes(term);
    onChange({
      ...state,
      excludeTerms: has ? state.excludeTerms.filter((t) => t !== term) : [...state.excludeTerms, term],
    });
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Field label="Ville de référence" icon={<MapPin className="h-4 w-4" />}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            placeholder="Nom de ville ou code postal…"
            className="pl-9"
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              onChange({ ...state, city: e.target.value });
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              blurTimer.current = setTimeout(() => setOpen(false), 150);
            }}
          />
          {open && results.length > 0 && (
            <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-lg">
              {results.map((c) => (
                <button
                  key={`${c.postalCode}-${c.name}`}
                  type="button"
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-accent/60"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (blurTimer.current) clearTimeout(blurTimer.current);
                    selectCity(c);
                  }}
                >
                  <span className="font-medium">{c.name}</span>
                  <span className="text-xs text-muted-foreground">{c.postalCode} · {c.department}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </Field>

      <Field label={`Rayon kilométrique — ${state.radiusKm} km`} icon={<Radar className="h-4 w-4" />}>
        <div className="flex flex-wrap gap-2">
          {RADIUS_OPTIONS.map((r) => (
            <Button
              key={r}
              type="button"
              size="sm"
              variant={state.radiusKm === r ? 'default' : 'outline'}
              onClick={() => onChange({ ...state, radiusKm: r })}
            >
              {r} km
            </Button>
          ))}
        </div>
        <Slider
          className="mt-4"
          value={[state.radiusKm]}
          min={5}
          max={150}
          step={5}
          onValueChange={(v) => onChange({ ...state, radiusKm: v[0] })}
        />
      </Field>

      <Field label="Types de contrat" icon={<FileText className="h-4 w-4" />}>
        <div className="flex flex-wrap gap-2">
          {CONTRACT_OPTIONS.map((c) => {
            const active = state.contracts.includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleContract(c)}
                className={cn(
                  'rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background hover:bg-accent/50',
                )}
              >
                {c}
              </button>
            );
          })}
        </div>
      </Field>

      <div className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-5">
        <ToggleRow
          icon={<Laptop className="h-4 w-4" />}
          title="Télétravail / Full remote"
          desc="Active le filtre remote sur les plateformes compatibles"
          checked={state.remote}
          onCheckedChange={(v) => onChange({ ...state, remote: v })}
        />
        <div className="h-px bg-border" />
        <ToggleRow
          icon={<Home className="h-4 w-4" />}
          title="Verrouiller le périmètre au domicile"
          desc="Priorise les offres au plus proche de chez vous"
          checked={state.lockRadiusToHome}
          onCheckedChange={(v) => onChange({ ...state, lockRadiusToHome: v })}
        />
        <div className="h-px bg-border" />
        <ToggleRow
          icon={<Clock className="h-4 w-4" />}
          title="Tri chronologique (offres récentes)"
          desc="Offres de moins de 24h à 7 jours en priorité"
          checked={state.sortByDate}
          onCheckedChange={(v) => onChange({ ...state, sortByDate: v })}
        />
      </div>

      <Field label="Exclusions par défaut" icon={<X className="h-4 w-4" />} className="md:col-span-2">
        <div className="flex flex-wrap items-center gap-2">
          <Switch
            checked={state.enableExclusions}
            onCheckedChange={(v) => onChange({ ...state, enableExclusions: v })}
          />
          <span className="text-sm text-muted-foreground">
            {state.enableExclusions ? 'Exclusions actives' : 'Exclusions désactivées'}
          </span>
          {state.excludeTerms.map((term) => (
            <Badge key={term} variant="secondary" className="gap-1">
              -{term}
              <button type="button" onClick={() => toggleExclusion(term)} className="ml-1 rounded-full hover:bg-muted">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          <AddExclusion onAdd={(t) => !state.excludeTerms.includes(t) && onChange({ ...state, excludeTerms: [...state.excludeTerms, t] })} />
        </div>
      </Field>
    </div>
  );
}

function Field({
  label,
  icon,
  children,
  className,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-xl border bg-card p-5', className)}>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </div>
      {children}
    </div>
  );
}

function ToggleRow({
  icon,
  title,
  desc,
  checked,
  onCheckedChange,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 text-primary">{icon}</span>
        <div>
          <div className="text-sm font-medium">{title}</div>
          <div className="text-xs text-muted-foreground">{desc}</div>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function AddExclusion({ onAdd }: { onAdd: (term: string) => void }) {
  const [value, setValue] = useState('');
  const [editing, setEditing] = useState(false);
  if (!editing) {
    return (
      <Button type="button" size="sm" variant="outline" onClick={() => setEditing(true)}>
        + Ajouter
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <Input
        autoFocus
        value={value}
        placeholder="terme à exclure"
        className="h-8 w-32"
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && value.trim()) {
            onAdd(value.trim());
            setValue('');
            setEditing(false);
          }
          if (e.key === 'Escape') setEditing(false);
        }}
      />
      <Button
        type="button"
        size="sm"
        onClick={() => {
          if (value.trim()) onAdd(value.trim());
          setValue('');
          setEditing(false);
        }}
      >
        OK
      </Button>
    </div>
  );
}
