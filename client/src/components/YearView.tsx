import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSaturday,
  isSunday,
} from 'date-fns';
import { de } from 'date-fns/locale';
import type { Availability, Profile } from '../types';
import { computeDayMatchStatus, formatDateStr } from '../utils/calendar';

interface YearViewProps {
  allAvailabilitiesMap: Map<string, Availability>;
  myProfile: Profile | null;
  otherProfile: Profile | null;
  onSelectMonth: (date: Date) => void;
}

export const YearView: React.FC<YearViewProps> = ({
  allAvailabilitiesMap,
  myProfile,
  otherProfile,
  onSelectMonth,
}) => {
  const [year, setYear] = useState<number>(new Date().getFullYear());

  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => new Date(year, i, 1));
  }, [year]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24 sm:pb-12">
      {/* Year Navigation */}
      <div className="flex items-center justify-between bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Jahresübersicht {year}
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setYear(year - 1)}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setYear(new Date().getFullYear())}
            className="text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            Aktuelles Jahr
          </button>
          <button
            onClick={() => setYear(year + 1)}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-xs text-zinc-500 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span>Beide frei (Match 🎉)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span>Teilweise</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          <span>Keine Zeit</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700"></span>
          <span>Offen</span>
        </div>
      </div>

      {/* 12 Months Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {months.map((monthDate) => {
          const days = eachDayOfInterval({
            start: startOfMonth(monthDate),
            end: endOfMonth(monthDate),
          });
          const weekendDays = days.filter((d) => isSaturday(d) || isSunday(d));

          let matchCount = 0;
          for (const d of weekendDays) {
            const dateStr = formatDateStr(d);
            const myKey = myProfile ? `${myProfile.id}:${dateStr}` : `1:${dateStr}`;
            const otherKey = otherProfile ? `${otherProfile.id}:${dateStr}` : `2:${dateStr}`;
            const myAvail = allAvailabilitiesMap.get(myKey);
            const otherAvail = allAvailabilitiesMap.get(otherKey);
            if (myAvail?.status === 'available' && otherAvail?.status === 'available') {
              matchCount++;
            }
          }

          return (
            <div
              key={monthDate.getMonth()}
              onClick={() => onSelectMonth(monthDate)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm hover:border-emerald-500/50 hover:shadow-md cursor-pointer transition flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 capitalize">
                  {format(monthDate, 'MMMM', { locale: de })}
                </h3>
                {matchCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {matchCount} Matches
                  </span>
                )}
              </div>

              {/* Mini Weekend List */}
              <div className="space-y-1.5">
                {weekendDays.map((d) => {
                  const dateStr = formatDateStr(d);
                  const isSat = isSaturday(d);
                  const myKey = myProfile ? `${myProfile.id}:${dateStr}` : `1:${dateStr}`;
                  const otherKey = otherProfile ? `${otherProfile.id}:${dateStr}` : `2:${dateStr}`;
                  const myAvail = allAvailabilitiesMap.get(myKey);
                  const otherAvail = allAvailabilitiesMap.get(otherKey);
                  const match = computeDayMatchStatus(myAvail, otherAvail);

                  let dotColor = 'bg-zinc-200 dark:bg-zinc-800';
                  if (match === 'both_available') dotColor = 'bg-emerald-500 shadow-sm shadow-emerald-500/50';
                  else if (match === 'partial_match') dotColor = 'bg-amber-500';
                  else if (match === 'both_busy') dotColor = 'bg-rose-500';
                  else if (myAvail?.status === 'available') dotColor = 'bg-emerald-400/60';

                  return (
                    <div
                      key={dateStr}
                      className={`flex items-center justify-between text-xs py-0.5 px-1.5 rounded ${
                        isSat ? 'mt-1 pt-1 border-t border-zinc-100 dark:border-zinc-800/50' : ''
                      }`}
                    >
                      <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[11px]">
                        {isSat ? 'Sa' : 'So'} {d.getDate()}.
                      </span>
                      <span className={`w-2 h-2 rounded-full ${dotColor}`}></span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};