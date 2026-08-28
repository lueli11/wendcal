import React, { useState, useMemo } from 'react';
import {
  Filter,
  Calendar,
  Sparkles,
  ArrowRight,
  Clock,
  Users,
} from 'lucide-react';
import type { Availability, AvailabilityStatus, Profile, Weekend, WeekendDay } from '../types';
import { WeekendCard } from './WeekendCard';
import { getUpcomingWeekends } from '../utils/calendar';

interface WeekendFeedViewProps {
  allAvailabilitiesMap: Map<string, Availability>;
  myProfile: Profile | null;
  otherProfile: Profile | null;
  onSetStatus: (dateStr: string, status: AvailabilityStatus) => void;
  onSetWeekendStatus: (satDateStr: string, sunDateStr: string, status: AvailabilityStatus) => void;
  onOpenNoteModal: (day: WeekendDay) => void;
}

export const WeekendFeedView: React.FC<WeekendFeedViewProps> = ({
  allAvailabilitiesMap,
  myProfile,
  otherProfile,
  onSetStatus,
  onSetWeekendStatus,
  onOpenNoteModal,
}) => {
  const [filter, setFilter] = useState<'all' | 'matches' | 'my_free' | 'open'>('all');
  const [monthsAhead, setMonthsAhead] = useState<number>(5);

  const weekends = useMemo(() => {
    return getUpcomingWeekends(
      monthsAhead,
      allAvailabilitiesMap,
      myProfile?.id || null,
      otherProfile?.id || null
    );
  }, [monthsAhead, allAvailabilitiesMap, myProfile, otherProfile]);

  const filteredWeekends = useMemo(() => {
    return weekends.filter((w) => {
      if (filter === 'all') return true;
      if (filter === 'matches') {
        return w.weekendMatchStatus === 'both_available' || w.weekendMatchStatus === 'partial_match';
      }
      if (filter === 'my_free') {
        return w.saturday.myAvailability?.status === 'available' || w.sunday.myAvailability?.status === 'available';
      }
      if (filter === 'open') {
        const mySat = w.saturday.myAvailability?.status || 'none';
        const otherSat = w.saturday.otherAvailability?.status || 'none';
        return mySat === 'none' || otherSat === 'none';
      }
      return true;
    });
  }, [weekends, filter]);

  // Group by Month & Year
  const groupedWeekends = useMemo(() => {
    const groups: { [key: string]: { title: string; items: Weekend[] } } = {};
    for (const w of filteredWeekends) {
      const key = `${w.monthName} ${w.year}`;
      if (!groups[key]) {
        groups[key] = { title: key, items: [] };
      }
      groups[key].items.push(w);
    }
    return Object.values(groups);
  }, [filteredWeekends]);

  // Quick stats
  const stats = useMemo(() => {
    let bothFreeCount = 0;
    let partialCount = 0;
    let myFreeCount = 0;
    let pendingCount = 0;

    for (const w of weekends) {
      if (w.sunday.isPast) continue;
      if (w.weekendMatchStatus === 'both_available') bothFreeCount++;
      else if (w.weekendMatchStatus === 'partial_match') partialCount++;

      const mySat = w.saturday.myAvailability?.status;
      const mySun = w.sunday.myAvailability?.status;
      if (mySat === 'available' || mySun === 'available') myFreeCount++;

      if (w.weekendMatchStatus === 'pending') pendingCount++;
    }
    return { bothFreeCount, partialCount, myFreeCount, pendingCount, total: weekends.length };
  }, [weekends]);

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-24 sm:pb-12">
      {/* Quick Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-emerald-500/15 border border-emerald-500/35 rounded-2xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <span className="text-xs font-bold">Beide frei 🎉</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
              {stats.bothFreeCount}
            </span>
            <span className="text-xs text-emerald-600/80 dark:text-emerald-400/80 ml-1">Matches</span>
          </div>
        </div>

        <div className="bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
            <span className="text-xs font-semibold">Teilweise frei</span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-amber-700 dark:text-amber-300">
              {stats.partialCount}
            </span>
            <span className="text-xs text-amber-600/80 dark:text-amber-400/80 ml-1">WEs</span>
          </div>
        </div>

        <div className="bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-indigo-600 dark:text-indigo-400">
            <span className="text-xs font-semibold">{myProfile?.name || 'Ich'} frei</span>
            <Users className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-indigo-700 dark:text-indigo-300">
              {stats.myFreeCount}
            </span>
            <span className="text-xs text-indigo-600/80 dark:text-indigo-400/80 ml-1">WEs</span>
          </div>
        </div>

        <div className="bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-semibold">Wartet auf Eintrag</span>
            <Filter className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-zinc-700 dark:text-zinc-200">
              {stats.pendingCount}
            </span>
            <span className="text-xs text-zinc-500 ml-1">WEs</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-medium">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition ${
              filter === 'all'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            Alle
          </button>
          <button
            onClick={() => setFilter('matches')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              filter === 'matches'
                ? 'bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-sm font-bold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            🎉 Nur Treffer (Beide frei)
          </button>
          <button
            onClick={() => setFilter('my_free')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              filter === 'my_free'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            {myProfile?.name || 'Ich'} frei
          </button>
          <button
            onClick={() => setFilter('open')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              filter === 'open'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            Ungeplant
          </button>
        </div>

        <span className="text-xs text-zinc-400">
          {filteredWeekends.length} {filteredWeekends.length === 1 ? 'Wochenende' : 'Wochenenden'}
        </span>
      </div>

      {/* Weekends List */}
      {groupedWeekends.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800">
          <Calendar className="w-10 h-10 text-zinc-400 mx-auto mb-3 opacity-50" />
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Keine Wochenenden für diesen Filter</h3>
          <p className="text-xs text-zinc-500 mt-1">
            Wähle „Alle“, um alle anstehenden Wochenenden anzuzeigen.
          </p>
        </div>
      ) : (
        groupedWeekends.map((group) => (
          <div key={group.title} className="space-y-3">
            {/* Month Sticky Header */}
            <div className="sticky top-16 z-20 backdrop-blur-md bg-zinc-50/90 dark:bg-zinc-950/90 py-2 flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                {group.title}
              </span>
              <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800"></div>
            </div>

            {/* Cards for this month */}
            <div className="space-y-3">
              {group.items.map((weekend) => (
                <WeekendCard
                  key={weekend.id}
                  weekend={weekend}
                  myProfile={myProfile}
                  otherProfile={otherProfile}
                  onSetStatus={onSetStatus}
                  onSetWeekendStatus={onSetWeekendStatus}
                  onOpenNoteModal={onOpenNoteModal}
                />
              ))}
            </div>
          </div>
        ))
      )}

      {/* Load more months button */}
      <div className="pt-4 text-center">
        <button
          onClick={() => setMonthsAhead((prev) => prev + 3)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
        >
          Weitere 3 Monate laden
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};