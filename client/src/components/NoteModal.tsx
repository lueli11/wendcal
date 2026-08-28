import React, { useState, useEffect } from 'react';
import {
  X,
  StickyNote,
  Check,
  Trash2,
  Sparkles,
} from 'lucide-react';
import type { WeekendDay } from '../types';

interface NoteModalProps {
  day: WeekendDay | null;
  onClose: () => void;
  onSaveNote: (dateStr: string, note: string) => void;
}

const PRESET_TAGS = [
  'Ganztägig',
  'Ab 17:00 Uhr',
  'Bis 14:00 Uhr',
  'Geburtstag',
  'Wandern',
  'Ausflug',
  'Familie',
  'Urlaub',
  'Sport',
];

export const NoteModal: React.FC<NoteModalProps> = ({
  day,
  onClose,
  onSaveNote,
}) => {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (day) {
      setNote(day.myAvailability?.note || '');
    }
  }, [day]);

  if (!day) return null;

  const handleSave = () => {
    onSaveNote(day.dateStr, note.trim());
    onClose();
  };

  const handleClear = () => {
    onSaveNote(day.dateStr, '');
    onClose();
  };

  const handleTagClick = (tag: string) => {
    if (!note) {
      setNote(tag);
    } else if (!note.includes(tag)) {
      setNote(`${note}, ${tag}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <StickyNote className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                {day.dayName}
              </span>
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                Notiz für den {day.dayNumber}. {day.monthName}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
              Notiz / Kommentar
            </label>
            <textarea
              autoFocus
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="z.B. Abends ab 18:00 Uhr Zeit, sonst Geburtstag feiern..."
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>

          {/* Quick Preset Chips */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              Schnell-Vorschläge:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagClick(tag)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-amber-100 dark:hover:bg-amber-950/60 hover:text-amber-800 dark:hover:text-amber-300 transition"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-950/50 border-t border-zinc-100 dark:border-zinc-800">
          {day.myAvailability?.note ? (
            <button
              onClick={handleClear}
              className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Löschen
            </button>
          ) : (
            <div></div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
            >
              Abbrechen
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-white hover:bg-amber-600 flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition"
            >
              <Check className="w-4 h-4" />
              Speichern
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};