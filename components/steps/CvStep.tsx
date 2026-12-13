'use client';

import { useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { Upload, FileText, Sparkles, RefreshCw, Trash2, Plus, Check, Pencil, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { analyzeCv, generateVariants } from '@/lib/cv';
import { CvReadError, extractCvText } from '@/lib/cv-extract';
import type { CvProfile, JobVariant, VariantCategory } from '@/lib/types';

const CATEGORY_LABELS: Record<VariantCategory, string> = {
  official: 'Officiel · ROME',
  modern: 'Moderne · LinkedIn / WTTJ',
  keywords: 'Mots-clés · Indeed / HelloWork',
  adjacent: 'Passerelle / Adjacent',
};

const CATEGORY_COLORS: Record<VariantCategory, string> = {
  official: 'bg-blue-100 text-blue-700 border-blue-200',
  modern: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  keywords: 'bg-amber-100 text-amber-700 border-amber-200',
  adjacent: 'bg-violet-100 text-violet-700 border-violet-200',
};

interface Props {
  cvs: CvProfile[];
  variants: JobVariant[];
  onCvsChange: (cvs: CvProfile[]) => void;
  onVariantsChange: (v: JobVariant[]) => void;
}

export function CvStep({ cvs, variants, onCvsChange, onVariantsChange }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [regenInstruction, setRegenInstruction] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList) => {
    setAnalyzing(true);
    try {
      const newCvs: CvProfile[] = [];
      for (const file of Array.from(files)) {
        try {
          const cv = analyzeCv(file.name, await extractCvText(file));
          newCvs.push(cv);
          if (cv.recentRoles.length === 0) {
            toast.warning(file.name, { description: 'Aucun poste reconnu : ajoutez un intitulé avec « Ajouter ».' });
          }
        } catch (err) {
          toast.error(file.name, { description: err instanceof CvReadError ? err.message : 'Analyse impossible.' });
        }
      }
      const merged = [...cvs, ...newCvs];
      onCvsChange(merged);
      const newVariants = newCvs.flatMap((c) => generateVariants(c));
      // Deduplicate against existing variant titles
      const existingTitles = new Set(variants.map((v) => v.title.toLowerCase()));
      const fresh = newVariants.filter((v) => !existingTitles.has(v.title.toLowerCase()));
      onVariantsChange([...variants, ...fresh]);
    } finally {
      setAnalyzing(false);
    }
  }, [cvs, variants, onCvsChange, onVariantsChange]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  };

  const removeCv = (id: string) => {
    onCvsChange(cvs.filter((c) => c.id !== id));
  };

  const regenerate = () => {
    if (cvs.length === 0) return;
    const all = cvs.flatMap((c) => generateVariants(c, regenInstruction || undefined));
    if (all.length === 0) {
      toast.warning('Aucun poste reconnu dans vos CV : vos intitulés actuels sont conservés.');
      return;
    }
    onVariantsChange(all);
    setRegenInstruction('');
  };

  const toggleVariant = (id: string) => {
    onVariantsChange(variants.map((v) => (v.id === id ? { ...v, enabled: !v.enabled } : v)));
  };

  const startEdit = (v: JobVariant) => {
    setEditingId(v.id);
    setEditValue(v.title);
  };

  const saveEdit = () => {
    if (editingId) {
      onVariantsChange(variants.map((v) => (v.id === editingId ? { ...v, title: editValue.trim() || v.title } : v)));
    }
    setEditingId(null);
  };

  const addManual = () => {
    onVariantsChange([
      ...variants,
      { id: `${Date.now()}`, title: 'Nouvel intitulé', category: 'modern', enabled: true },
    ]);
  };

  const removeVariant = (id: string) => {
    onVariantsChange(variants.filter((v) => v.id !== id));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={cn(
            'flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors',
            dragOver ? 'border-primary bg-primary/5' : 'border-border bg-card',
          )}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="h-6 w-6" />
          </div>
          <div>
            <p className="font-medium">Glissez-déposez vos CV ici</p>
            <p className="text-sm text-muted-foreground">Formats PDF, DOCX ou TXT</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={analyzing}>
            {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Parcourir
          </Button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.md,text/plain"
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
        </div>

        <div className="space-y-2">
          {cvs.length === 0 ? (
            <p className="rounded-lg border border-dashed bg-muted/30 p-4 text-center text-sm text-muted-foreground">
              Aucun CV analysé pour le moment.
            </p>
          ) : (
            cvs.map((cv) => (
              <div key={cv.id} className="rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{cv.fileName}</div>
                      <div className="text-xs text-muted-foreground">
                        {cv.seniority} · {cv.skills.length} compétences · {cv.recentRoles.length} postes
                      </div>
                    </div>
                  </div>
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeCv(cv.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{cv.summary}</p>
                {cv.skills.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {cv.skills.slice(0, 8).map((s) => (
                      <Badge key={s} variant="secondary" className="text-[11px]">{s}</Badge>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-primary" />
              Variantes d'intitulés générées
              <Badge variant="secondary" className="text-[11px]">{variants.length}</Badge>
            </div>
            <div className="flex gap-1">
              <Button type="button" size="sm" variant="outline" onClick={addManual}>
                <Plus className="h-3.5 w-3.5" /> Ajouter
              </Button>
            </div>
          </div>

          <div className="mb-3 flex gap-2">
            <Input
              value={regenInstruction}
              placeholder="Consigne IA : « orienter vers le management »…"
              onChange={(e) => setRegenInstruction(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && regenerate()}
            />
            <Button type="button" size="sm" onClick={regenerate} disabled={cvs.length === 0}>
              <RefreshCw className="h-3.5 w-3.5" /> Régénérer
            </Button>
          </div>

          <div className="max-h-[420px] space-y-2 overflow-y-auto scrollbar-thin pr-1">
            {variants.length === 0 ? (
              <p className="rounded-lg border border-dashed bg-muted/30 p-4 text-center text-sm text-muted-foreground">
                Déposez un CV pour générer des intitulés de postes.
              </p>
            ) : (
              variants.map((v) => (
                <div
                  key={v.id}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border p-2.5 transition-colors',
                    v.enabled ? 'bg-background' : 'bg-muted/40 opacity-60',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleVariant(v.id)}
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                      v.enabled ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
                    )}
                  >
                    {v.enabled && <Check className="h-3 w-3" />}
                  </button>
                  <Badge variant="outline" className={cn('text-[10px]', CATEGORY_COLORS[v.category])}>
                    {CATEGORY_LABELS[v.category]}
                  </Badge>
                  {editingId === v.id ? (
                    <Input
                      autoFocus
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit();
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      className="h-7 flex-1"
                    />
                  ) : (
                    <span className="flex-1 truncate text-sm">{v.title}</span>
                  )}
                  {editingId === v.id ? (
                    <div className="flex gap-1">
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={saveEdit}>
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingId(null)}>
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-1">
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={() => startEdit(v)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={() => removeVariant(v.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-primary/5 p-4 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">À propos de l'analyse IA</p>
          <p className="mt-1">
            Le moteur détecte la séniorité, les compétences clés et les derniers postes occupés, puis génère des
            variantes adaptées à chaque type de plateforme. Éditez, désactivez ou régénérez librement.
          </p>
        </div>
      </div>
    </div>
  );
}
