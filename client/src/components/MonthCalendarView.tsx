import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  StickyNote,
  Check,
  HelpCircle,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isSaturday,
  isSunday,
  addMonths,
  subMonths,
  startOfDay,
  isBefore,
} from 'date-fns';
import { de } from 'date-fns/locale';
import type { Availability, AvailabilityStatus, WeekendDay } from '../types';
import { formatDateStr, getStatusDetails } from '../utils/calendar';

interface MonthCalendarViewProps {
  availMap: Map<string, Availability>;
  onSetStatus: (dateStr: string, status: AvailabilityStatus) => void;
  onOpenNoteModal: (day: WeekendDay) => void;
}

export const MonthCalendarView: React.FC<MonthCalendarViewProps> = ({
  availMap,
  onSetStatus,
  onOpenNoteModal,
}) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDay, setSelectedDay] = useState<WeekendDay | null>(null);

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday start
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const allDays = eachDayOfInterval({ start: startDate, end: endDate });
    const today = startOfDay(new Date());

    return allDays.map((date) => {
      const dateStr = formatDateStr(date);
      const isSat = isSaturday(date);
      const isSun = isSunday(date);
      const isWeekend = isSat || isSun;
      const isCurrentMonth = isSameMonth(date, currentMonth);

      const dayObj: WeekendDay = {
        date,
        dateStr,
        dayName: isSat ? 'Samstag' : 'Sonntag',
        dayShort: isSat ? 'Sa' : 'So',
        dayNumber: date.getDate(),
        monthName: format(date, 'MMM', { locale: de }),
        isPast: isBefore(startOfDay(date), today),
        isToday: isSameDay(date, today),
        availability: availMap.get(dateStr),
      };

      return {
        date,
        dateStr,
        dayObj,
        isWeekend,
        isCurrentMonth,
        isToday: isSameDay(date, today),
      };
    });
  }, [currentMonth, availMap]);

  const weekDayHeaders = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-24 sm:pb-12">
      {/* Month Navigation Card */}
      <div className="flex items-center justify-between bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <h2 className="text-lg sm:text-xl font-bold capitalize text-zinc-900 dark:text-zinc-100">
            {format(currentMonth, 'MMMM yyyy', { locale: de })}
          </h2>
          <button
            onClick={() => setCurrentMonth(new Date())}
            className="text-xs px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition font-medium"
          >
            Heute
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 sm:p-5 shadow-sm">
        {/* Header Row */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
          {weekDayHeaders.map((header, idx) => (
            <div
              key={header}
              className={`py-1.5 ${idx >= 5 ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : ''}`}
            >
              {header}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {days.map(({ date, dateStr, dayObj, isWeekend, isCurrentMonth, isToday }) => {
            if (!isWeekend) {
              // Weekday (Mo-Fr) - minimalist
              return (
                <div
                  key={dateStr}
                  className={`min-h-[52px] sm:min-h-[70px] p-1.5 rounded-xl border border-transparent flex flex-col justify-start items-center ${
                    isCurrentMonth ? 'text-zinc-400 dark:text-zinc-600' : 'text-zinc-300 dark:text-zinc-800 opacity-40'
                  } ${isToday ? 'bg-zinc-100 dark:bg-zinc-800/40' : ''}`}
                >
                  <span className={`text-xs sm:text-sm font-medium ${isToday ? 'font-bold text-zinc-900 dark:text-zinc-100' : ''}`}>
                    {date.getDate()}
                  </span>
                </div>
              );
            }

            // Weekend day (Sa or So) - interactive
            const status = dayObj.availability?.status || 'none';
            const statusInfo = getStatusDetails(status);
            const note = dayObj.availability?.note;

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDay(dayObj)}
                className={`min-h-[64px] sm:min-h-[82px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-all relative ${
                  isCurrentMonth ? '' : 'opacity-40'
                } ${
                  status !== 'none'
                    ? `${statusInfo.bg} ${statusInfo.border} shadow-sm`
                    : 'bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700/60 hover:border-emerald-500/50'
                } ${isToday ? 'ring-2 ring-emerald-500' : ''}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs sm:text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    {date.getDate()}
                  </span>
                  {status !== 'none' && (
                    <span className="text-xs sm:text-sm">{statusInfo.emoji}</span>
                  )}
                </div>

                {note ? (
                  <div className="flex items-center gap-1 text-[10px] sm:text-xs text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/60 px-1 py-0.5 rounded truncate max-w-full">
                    <StickyNote className="w-2.5 h-2.5 flex-shrink-0" />
                    <span className="truncate">{note}</span>
                  </div>
                ) : (
                  <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500">
                    {status === 'none' ? 'Offen' : statusInfo.shortLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Quick Action Drawer / Panel */}
      {selectedDay && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-lg animate-in fade-in duration-150">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {selectedDay.dayName}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {selectedDay.dayNumber}. {selectedDay.monthName} {currentMonth.getFullYear()}
              </h3>
            </div>
            <button
              onClick={() => setSelectedDay(null)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-3">
            <button
              onClick={() => {
                onSetStatus(selectedDay.dateStr, 'available');
                setSelectedDay(null);
              }}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30 hover:bg-emerald-700 transition"
            >
              <Check className="w-4 h-4" />
              Frei / Zeit
            </button>
            <button
              onClick={() => {
                onSetStatus(selectedDay.dateStr, 'maybe');
                setSelectedDay(null);
              }}
              className="py-2.5 px-3 rounded-xl bg-amber-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/30 hover:bg-amber-600 transition"
            >
              <HelpCircle className="w-4 h-4" />
              Vielleicht
            </button>
            <button
              onClick={() => {
                onSetStatus(selectedDay.dateStr, 'busy');
                setSelectedDay(null);
              }}
              className="py-2.5 px-3 rounded-xl bg-rose-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/30 hover:bg-rose-700 transition"
            >
              <X className="w-4 h-4" />
              Keine Zeit
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            <button
              onClick={() => {
                onOpenNoteModal(selectedDay);
                setSelectedDay(null);
              }}
              className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-medium"
            >
              <StickyNote className="w-3.5 h-3.5" />
              {selectedDay.availability?.note ? 'Notiz bearbeiten' : 'Notiz hinzufügen'}
            </button>
            {selectedDay.availability?.status && selectedDay.availability.status !== 'none' && (
              <button
                onClick={() => {
                  onSetStatus(selectedDay.dateStr, 'none');
                  setSelectedDay(null);
                }}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Zurücksetzen
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
