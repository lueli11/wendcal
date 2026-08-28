import React from 'react';
import {
  Calendar as CalendarIcon,
  ListFilter,
  CalendarDays,
  Grid3X3,
  Share2,
  Moon,
  Sun,
  UserCheck,
  Edit3,
} from 'lucide-react';
import type { Profile } from '../types';

interface NavbarProps {
  viewMode: 'feed' | 'calendar' | 'year';
  setViewMode: (mode: 'feed' | 'calendar' | 'year') => void;
  profiles: Profile[];
  myProfile: Profile | null;
  onSwitchUser: (id: number) => void;
  onOpenProfileModal: () => void;
  onOpenShareModal: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  matchStats: { bothFreeWeekends: number; totalFutureWeekends: number };
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  setViewMode,
  profiles,
  myProfile,
  onSwitchUser,
  onOpenProfileModal,
  onOpenShareModal,
  darkMode,
  setDarkMode,
  matchStats,
}) => {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-zinc-950/85 border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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
                2-Personen
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:block">
              🎉 {matchStats.bothFreeWeekends} gemeinsame freie Wochenenden
            </p>
          </div>
        </div>

        {/* 2-Person Quick Switcher Pill */}
        <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-inner">
          <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 px-2 hidden lg:inline">
            Eintragen als:
          </span>
          {profiles.map((p) => {
            const isMe = myProfile?.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onSwitchUser(p.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isMe
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-100'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50'
                }`}
              >
                <UserCheck className={`w-3.5 h-3.5 ${isMe ? 'opacity-100' : 'opacity-40'}`} />
                <span>{p.name}</span>
              </button>
            );
          })}
          <button
            onClick={onOpenProfileModal}
            title="Namen anpassen"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 ml-1 transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* View Switcher (Desktop) */}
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
            Kalender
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
            Jahr
          </button>
        </nav>

        {/* Right Actions: Share, Theme */}
        <div className="flex items-center gap-2">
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
