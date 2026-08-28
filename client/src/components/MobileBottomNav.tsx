import React from 'react';
import {
  ListFilter,
  CalendarDays,
  Grid3X3,
  Share2,
} from 'lucide-react';

interface MobileBottomNavProps {
  viewMode: 'feed' | 'calendar' | 'year';
  setViewMode: (mode: 'feed' | 'calendar' | 'year') => void;
  onOpenShareModal: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  viewMode,
  setViewMode,
  onOpenShareModal,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-lg border-t border-zinc-200 dark:border-zinc-800 px-4 py-2 flex items-center justify-around pb-safe">
      <button
        onClick={() => setViewMode('feed')}
        className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
          viewMode === 'feed'
            ? 'text-emerald-600 dark:text-emerald-400 font-bold'
            : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700'
        }`}
      >
        <ListFilter className="w-5 h-5" />
        <span className="text-[11px]">Wochenenden</span>
      </button>

      <button
        onClick={() => setViewMode('calendar')}
        className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
          viewMode === 'calendar'
            ? 'text-emerald-600 dark:text-emerald-400 font-bold'
            : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700'
        }`}
      >
        <CalendarDays className="w-5 h-5" />
        <span className="text-[11px]">Kalender</span>
      </button>

      <button
        onClick={() => setViewMode('year')}
        className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
          viewMode === 'year'
            ? 'text-emerald-600 dark:text-emerald-400 font-bold'
            : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700'
        }`}
      >
        <Grid3X3 className="w-5 h-5" />
        <span className="text-[11px]">Jahr</span>
      </button>

      <button
        onClick={onOpenShareModal}
        className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-zinc-400 dark:text-zinc-500 hover:text-emerald-500 transition"
      >
        <Share2 className="w-5 h-5" />
        <span className="text-[11px]">Teilen</span>
      </button>
    </nav>
  );
};
