import React, { useState, useMemo } from 'react';
import {
  Filter,
  Calendar,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react';
import type { Availability, AvailabilityStatus, Weekend, WeekendDay } from '../types';
import { WeekendCard } from './WeekendCard';
import { getUpcomingWeekends } from '../utils/calendar';

interface WeekendFeedViewProps {
  availMap: Map<string, Availability>;
  onSetStatus: (dateStr: string, status: AvailabilityStatus) => void;
  onSetWeekendStatus: (satDateStr: string, sunDateStr: string, status: AvailabilityStatus) => void;
  onOpenNoteModal: (day: WeekendDay) => void;
}

export const WeekendFeedView: React.FC<WeekendFeedViewProps> = ({
  availMap,
  onSetStatus,
  onSetWeekendStatus,
  onOpenNoteModal,
}) => {
  const [filter, setFilter] = useState<'all' | 'free' | 'open'>('all');
  const [monthsAhead, setMonthsAhead] = useState<number>(5);

  const weekends = useMemo(() => {
    return getUpcomingWeekends(monthsAhead, availMap);
  }, [monthsAhead, availMap]);

  const filteredWeekends = useMemo(() => {
    return weekends.filter((w) => {
      if (filter === 'all') return true;
      const sat = w.saturday.availability?.status;
      const sun = w.sunday.availability?.status;

      if (filter === 'free') {
        return sat === 'available' || sun === 'available';
      }
      if (filter === 'open') {
        return !sat || sat === 'none' || !sun || sun === 'none';
      }
      return true;
    });
  }, [weekends, filter]);

  // Group by Month & Year for nice visual sectioning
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
    let availableCount = 0;
    let partialCount = 0;
    let busyCount = 0;
    let openCount = 0;

    for (const w of weekends) {
      if (w.sunday.isPast) continue;
      const sat = w.saturday.availability?.status || 'none';
      const sun = w.sunday.availability?.status || 'none';

      if (sat === 'available' && sun === 'available') {
        availableCount++;
      } else if (sat === 'available' || sun === 'available') {
        partialCount++;
      } else if (sat === 'busy' && sun === 'busy') {
        busyCount++;
      } else {
        openCount++;
      }
    }
    return { availableCount, partialCount, busyCount, openCount, total: weekends.length };
  }, [weekends]);

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-24 sm:pb-12">
      {/* Quick Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <span className="text-xs font-semibold">Ganz frei</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
              {stats.availableCount}
            </span>
            <span className="text-xs text-emerald-600/80 dark:text-emerald-400/80 ml-1">WEs</span>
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

        <div className="bg-rose-500/10 dark:bg-rose-500/15 border border-rose-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-rose-600 dark:text-rose-400">
            <span className="text-xs font-semibold">Verplant</span>
            <Calendar className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-rose-700 dark:text-rose-300">
              {stats.busyCount}
            </span>
            <span className="text-xs text-rose-600/80 dark:text-rose-400/80 ml-1">WEs</span>
          </div>
        </div>

        <div className="bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-semibold">Noch offen</span>
            <Filter className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-zinc-700 dark:text-zinc-200">
              {stats.openCount}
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
            Alle Wochenenden
          </button>
          <button
            onClick={() => setFilter('free')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              filter === 'free'
                ? 'bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Nur Freie
          </button>
          <button
            onClick={() => setFilter('open')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              filter === 'open'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-zinc-400"></span>
            Ungeplant
          </button>
        </div>

        <span className="text-xs text-zinc-400">
          {filteredWeekends.length} {filteredWeekends.length === 1 ? 'Wochenende' : 'Wochenenden'}
        </span>
      </div>

      {/* Weekends List grouped by Month */}
      {groupedWeekends.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800">
          <Calendar className="w-10 h-10 text-zinc-400 mx-auto mb-3 opacity-50" />
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Keine Wochenenden gefunden</h3>
          <p className="text-xs text-zinc-500 mt-1">
            Passe deine Filtereinstellungen an, um mehr anzuzeigen.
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
