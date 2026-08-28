import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { WeekendFeedView } from './components/WeekendFeedView';
import { MonthCalendarView } from './components/MonthCalendarView';
import { YearView } from './components/YearView';
import { ShareModal } from './components/ShareModal';
import { NoteModal } from './components/NoteModal';
import { ProfileModal } from './components/ProfileModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { useWendcal } from './hooks/useWendcal';
import type { WeekendDay } from './types';
import { getUpcomingWeekends } from './utils/calendar';
import { Loader2 } from 'lucide-react';

export const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'feed' | 'calendar' | 'year'>('feed');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedNoteDay, setSelectedNoteDay] = useState<WeekendDay | null>(null);

  // Dark mode with localStorage persistence
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('wendcal_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('wendcal_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('wendcal_theme', 'light');
    }
  }, [darkMode]);

  const {
    profiles,
    activeProfile,
    setActiveProfileId,
    availMap,
    loading,
    setStatus,
    setWeekendStatus,
    addProfile,
    removeProfile,
  } = useWendcal();

  // Compute overall stats
  const allUpcoming = useMemo(() => {
    return getUpcomingWeekends(6, availMap);
  }, [availMap]);

  const stats = useMemo(() => {
    const futureWeekends = allUpcoming.filter((w) => !w.sunday.isPast);
    let totalAvailableWeekends = 0;
    for (const w of futureWeekends) {
      const sat = w.saturday.availability?.status;
      const sun = w.sunday.availability?.status;
      if (sat === 'available' || sun === 'available') {
        totalAvailableWeekends++;
      }
    }
    return {
      totalAvailableWeekends,
      totalFutureWeekends: futureWeekends.length,
    };
  }, [allUpcoming]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col transition-colors">
      {/* Header / Navbar */}
      <Navbar
        viewMode={viewMode}
        setViewMode={setViewMode}
        profiles={profiles}
        activeProfile={activeProfile}
        onSelectProfile={setActiveProfileId}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onOpenShareModal={() => setIsShareModalOpen(true)}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        stats={stats}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6">
        {loading && availMap.size === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-zinc-400">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-sm font-medium">Kalender wird geladen...</p>
          </div>
        ) : (
          <>
            {viewMode === 'feed' && (
              <WeekendFeedView
                availMap={availMap}
                onSetStatus={setStatus}
                onSetWeekendStatus={setWeekendStatus}
                onOpenNoteModal={setSelectedNoteDay}
              />
            )}

            {viewMode === 'calendar' && (
              <MonthCalendarView
                availMap={availMap}
                onSetStatus={setStatus}
                onOpenNoteModal={setSelectedNoteDay}
              />
            )}

            {viewMode === 'year' && (
              <YearView
                availMap={availMap}
                onSelectMonth={() => setViewMode('calendar')}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation */}
      <MobileBottomNav
        viewMode={viewMode}
        setViewMode={setViewMode}
        onOpenShareModal={() => setIsShareModalOpen(true)}
      />

      {/* Modals */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        weekends={allUpcoming}
        activeProfile={activeProfile}
      />

      <NoteModal
        day={selectedNoteDay}
        onClose={() => setSelectedNoteDay(null)}
        onSaveNote={(dateStr, note) => {
          const currentStatus = availMap.get(dateStr)?.status || 'none';
          setStatus(dateStr, currentStatus === 'none' ? 'available' : currentStatus, note);
        }}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profiles={profiles}
        activeProfile={activeProfile}
        onSelectProfile={setActiveProfileId}
        onAddProfile={addProfile}
        onRemoveProfile={removeProfile}
      />
    </div>
  );
};

export default App;
