'use client';

import { useState } from 'react';
import { UserCog, Plus, Trash2, Check, Pencil, X, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { SearchProfile } from '@/lib/types';

interface Props {
  profiles: SearchProfile[];
  activeId: string | null;
  onSwitch: (id: string) => void;
  onCreate: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

export function ProfilesStep({ profiles, activeId, onSwitch, onCreate, onRename, onDelete }: Props) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-xl border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <UserCog className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Gestion des profils de recherche</h3>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Conservez plusieurs profils distincts (ex. « Profil Technique » et « Profil Management »).
          Chaque profil mémorise vos critères, CV analysés, variantes validées et historique de clics.
        </p>

        <div className="mb-4 flex gap-2">
          <Input
            value={newName}
            placeholder="Nom du nouveau profil…"
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newName.trim()) {
                onCreate(newName.trim());
                setNewName('');
              }
            }}
          />
          <Button
            type="button"
            onClick={() => {
              if (newName.trim()) {
                onCreate(newName.trim());
                setNewName('');
              }
            }}
          >
            <Plus className="h-4 w-4" /> Créer
          </Button>
        </div>

        <div className="space-y-2">
          {profiles.map((p) => {
            const isActive = p.id === activeId;
            const enabledVariants = p.variants.filter((v) => v.enabled).length;
            return (
              <div
                key={p.id}
                className={cn(
                  'flex items-center gap-3 rounded-lg border p-3 transition-colors',
                  isActive ? 'border-primary bg-primary/5' : 'border-border bg-background',
                )}
              >
                <button
                  type="button"
                  onClick={() => onSwitch(p.id)}
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                    isActive ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
                  )}
                >
                  {isActive && <Check className="h-3 w-3" />}
                </button>

                {editingId === p.id ? (
                  <Input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        onRename(p.id, editValue.trim() || p.name);
                        setEditingId(null);
                      }
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="h-8 flex-1"
                  />
                ) : (
                  <div className="flex flex-1 items-center gap-2">
                    <FolderOpen className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{p.name}</span>
                    {isActive && <Badge variant="secondary" className="text-[10px]">Actif</Badge>}
                    <span className="text-xs text-muted-foreground">
                      · {p.cvs.length} CV · {enabledVariants} intitulés · {p.clicks.length} clics
                    </span>
                  </div>
                )}

                {editingId === p.id ? (
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => {
                        onRename(p.id, editValue.trim() || p.name);
                        setEditingId(null);
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditingId(null)}>
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => {
                        setEditingId(p.id);
                        setEditValue(p.name);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => onDelete(p.id)}
                      disabled={profiles.length <= 1}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border bg-primary/5 p-4 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Confidentialité</p>
        <p className="mt-1">
          Toutes vos données (CV, critères, historique) sont stockées localement dans votre navigateur.
          Aucune information n'est envoyée vers un serveur externe.
        </p>
      </div>
    </div>
  );
}
