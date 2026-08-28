import React, { useState } from 'react';
import {
  X,
  UserPlus,
  Users,
  Check,
  Trash2,
} from 'lucide-react';
import type { Profile } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: Profile[];
  activeProfile: Profile | null;
  onSelectProfile: (id: number) => void;
  onAddProfile: (name: string, color: string) => Promise<any>;
  onRemoveProfile: (id: number) => Promise<any>;
}

const COLORS = [
  { id: 'emerald', label: 'Grün', bgClass: 'bg-emerald-500' },
  { id: 'indigo', label: 'Blau', bgClass: 'bg-indigo-500' },
  { id: 'amber', label: 'Orange', bgClass: 'bg-amber-500' },
  { id: 'rose', label: 'Rot', bgClass: 'bg-rose-500' },
  { id: 'violet', label: 'Lila', bgClass: 'bg-violet-500' },
  { id: 'cyan', label: 'Cyan', bgClass: 'bg-cyan-500' },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profiles,
  activeProfile,
  onSelectProfile,
  onAddProfile,
  onRemoveProfile,
}) => {
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState('emerald');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setIsSubmitting(true);
      setError(null);
      await onAddProfile(name.trim(), selectedColor);
      setName('');
    } catch (err: any) {
      setError(err.message || 'Fehler beim Erstellen');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                Profile & Personen verwalten
              </h3>
              <p className="text-xs text-zinc-500">
                Wechsle zwischen Kalendern oder lege weitere an
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Existing Profiles List */}
        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Vorhandene Profile
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {profiles.map((p) => {
                const isActive = activeProfile?.id === p.id;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                      isActive
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                        : 'bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700/60 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <button
                      onClick={() => onSelectProfile(p.id)}
                      className="flex items-center gap-2.5 flex-1 text-left"
                    >
                      <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                      <span className="text-sm font-semibold">{p.name}</span>
                      {p.is_default && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300">
                          Standard
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      {isActive && (
                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mr-2">
                          <Check className="w-3.5 h-3.5" /> Aktiv
                        </span>
                      )}
                      {!p.is_default && (
                        <button
                          onClick={() => onRemoveProfile(p.id)}
                          title="Profil löschen"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Profile Form */}
          <form onSubmit={handleSubmit} className="pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-emerald-500" />
              Neues Profil erstellen
            </label>

            {error && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name (z.B. Partner, Familie)..."
                  className="flex-1 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !name.trim()}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition shadow-sm"
                >
                  Hinzufügen
                </button>
              </div>

              {/* Color selector */}
              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-[11px] text-zinc-400 mr-1">Farbe:</span>
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c.id)}
                    className={`w-5 h-5 rounded-full ${c.bgClass} transition flex items-center justify-center ${
                      selectedColor === c.id ? 'ring-2 ring-offset-2 ring-zinc-500 ring-offset-white dark:ring-offset-zinc-900' : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 border-t border-zinc-100 dark:border-zinc-800 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
