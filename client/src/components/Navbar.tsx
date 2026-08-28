import React from 'react';
import {
  Calendar as CalendarIcon,
  ListFilter,
  CalendarDays,
  Grid3X3,
  Share2,
  Moon,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';
import type { Profile } from '../types';

interface NavbarProps {
  viewMode: 'feed' | 'calendar' | 'year';
  setViewMode: (mode: 'feed' | 'calendar' | 'year') => void;
  profiles: Profile[];
  activeProfile: Profile | null;
  onSelectProfile: (id: number) => void;
  onOpenProfileModal: () => void;
  onOpenShareModal: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  stats: { totalAvailableWeekends: number; totalFutureWeekends: number };
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  setViewMode,
  profiles,
  activeProfile,
  onSelectProfile,
  onOpenProfileModal,
  onOpenShareModal,
  darkMode,
  setDarkMode,
  stats,
}) => {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-zinc-950/85 border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <CalendarIcon className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-700 dark:from-zinc-100 dark:to-zinc-300 bg-clip-text text-transparent">
                WendCal
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                Wochenenden
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:block">
              {stats.totalAvailableWeekends} von {stats.totalFutureWeekends} Wochenenden frei
            </p>
          </div>
        </div>

        {/* View Switcher (Desktop / Tablet) */}
        <nav className="hidden md:flex items-center p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-medium">
          <button
            onClick={() => setViewMode('feed')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              viewMode === 'feed'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <ListFilter className="w-4 h-4" />
            Wochenend-Feed
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              viewMode === 'calendar'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            Monats-Kalender
          </button>
          <button
            onClick={() => setViewMode('year')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              viewMode === 'year'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
            Jahresübersicht
          </button>
        </nav>

        {/* Right Actions: Profile, Share, DarkMode */}
        <div className="flex items-center gap-2">
          {/* Profile Switcher */}
          {profiles.length > 1 ? (
            <div className="relative">
              <select
                value={activeProfile?.id || ''}
                onChange={(e) => onSelectProfile(Number(e.target.value))}
                className="appearance-none bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium rounded-lg px-3 py-1.5 pr-7 text-zinc-800 dark:text-zinc-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    ?? {p.name}
                  </option>
                ))}
              </select>
              <Users className="w-3.5 h-3.5 absolute right-2 top-2.5 text-zinc-400 pointer-events-none" />
            </div>
          ) : (
            <button
              onClick={onOpenProfileModal}
              title="Profil verwalten / weiteres Profil anlegen"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <Users className="w-4 h-4 text-zinc-400" />
              <span>{activeProfile?.name || 'Mein Kalender'}</span>
            </button>
          )}

          <button
            onClick={onOpenProfileModal}
            title="Profile & Personen verwalten"
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <UserPlus className="w-4 h-4" />
          </button>

          {/* Share & Export */}
          <button
            onClick={onOpenShareModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-900 transition shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Teilen / iCal</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? 'Heller Modus' : 'Dunkler Modus'}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-600" />}
          </button>
        </div>
      </div>
    </header>
  );
};
