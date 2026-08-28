import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  StickyNote,
  Check,
  HelpCircle,
  X,
  RotateCcw,
  Users,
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
import type { Availability, AvailabilityStatus, Profile, WeekendDay } from '../types';
import { computeDayMatchStatus, formatDateStr, getStatusDetails } from '../utils/calendar';

interface MonthCalendarViewProps {
  allAvailabilitiesMap: Map<string, Availability>;
  myProfile: Profile | null;
  otherProfile: Profile | null;
  onSetStatus: (dateStr: string, status: AvailabilityStatus, note?: string) => void;
  onOpenNoteModal: (day: WeekendDay) => void;
}

const MAYBE_PRESETS = [
  'Erst ab 17:00',
  'Bis 14:00',
  'Unter Vorbehalt',
  'Noch unsicher',
  'Wetterabhängig',
];

const BUSY_PRESETS = [
  'Familienfeier',
  'Geburtstag',
  'Wandern / Ausflug',
  'Arbeit / Dienst',
  'Urlaub',
  'Bereits verplant',
];

export const MonthCalendarView: React.FC<MonthCalendarViewProps> = ({
  allAvailabilitiesMap,
  myProfile,
  otherProfile,
  onSetStatus,
  onOpenNoteModal,
}) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDay, setSelectedDay] = useState<WeekendDay | null>(null);
  const [activeQuickCommentStatus, setActiveQuickCommentStatus] = useState<AvailabilityStatus | null>(null);
  const [quickCommentInput, setQuickCommentInput] = useState<string>('');

  const myName = myProfile?.name || 'Ich';
  const otherName = otherProfile?.name || 'Partner/in';

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const allDays = eachDayOfInterval({ start: startDate, end: endDate });
    const today = startOfDay(new Date());

    return allDays.map((date) => {
      const dateStr = formatDateStr(date);
      const isSat = isSaturday(date);
      const isSun = isSunday(date);
      const isWeekend = isSat || isSun;
      const isCurrentMonth = isSameMonth(date, currentMonth);

      const myKey = myProfile ? `${myProfile.id}:${dateStr}` : `1:${dateStr}`;
      const otherKey = otherProfile ? `${otherProfile.id}:${dateStr}` : `2:${dateStr}`;

      const myAvailability = allAvailabilitiesMap.get(myKey);
      const otherAvailability = allAvailabilitiesMap.get(otherKey);

      const allAvails: { [key: number]: Availability } = {};
      if (myProfile && myAvailability) allAvails[myProfile.id] = myAvailability;
      if (otherProfile && otherAvailability) allAvails[otherProfile.id] = otherAvailability;

      const matchStatus = computeDayMatchStatus(myAvailability, otherAvailability);

      const dayObj: WeekendDay = {
        date,
        dateStr,
        dayName: isSat ? 'Samstag' : 'Sonntag',
        dayShort: isSat ? 'Sa' : 'So',
        dayNumber: date.getDate(),
        monthName: format(date, 'MMM', { locale: de }),
        isPast: isBefore(startOfDay(date), today),
        isToday: isSameDay(date, today),
        myAvailability,
        otherAvailability,
        allAvailabilities: allAvails,
        matchStatus,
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
  }, [currentMonth, allAvailabilitiesMap, myProfile, otherProfile]);

  const weekDayHeaders = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  const handleSelectDay = (day: WeekendDay) => {
    setSelectedDay(day);
    setActiveQuickCommentStatus(null);
    setQuickCommentInput(day.myAvailability?.note || '');
  };

  const handleStatusSelectInModal = (status: AvailabilityStatus) => {
    if (!selectedDay) return;
    if (status === 'available' || status === 'none') {
      onSetStatus(selectedDay.dateStr, status);
      setSelectedDay(null);
    } else {
      // For maybe or busy, reveal quick reason chips directly in modal
      setActiveQuickCommentStatus(status);
      onSetStatus(selectedDay.dateStr, status);
    }
  };

  const handleApplyReason = (reason: string) => {
    if (!selectedDay || !activeQuickCommentStatus) return;
    const finalNote = quickCommentInput ? `${quickCommentInput}, ${reason}` : reason;
    setQuickCommentInput(finalNote);
    onSetStatus(selectedDay.dateStr, activeQuickCommentStatus, finalNote);
  };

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
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-3 sm:p-5 shadow-sm">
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

            const myStatus = dayObj.myAvailability?.status || 'none';
            const otherStatus = dayObj.otherAvailability?.status || 'none';
            const myStatusInfo = getStatusDetails(myStatus);
            const otherStatusInfo = getStatusDetails(otherStatus);
            const isMatch = dayObj.matchStatus === 'both_available';

            return (
              <button
                key={dateStr}
                onClick={() => handleSelectDay(dayObj)}
                className={`min-h-[64px] sm:min-h-[82px] p-1.5 sm:p-2 rounded-2xl border text-left flex flex-col justify-between transition-all relative ${
                  isCurrentMonth ? '' : 'opacity-40'
                } ${
                  isMatch
                    ? 'bg-emerald-500/20 border-emerald-500/60 shadow-sm ring-1 ring-emerald-500/30'
                    : myStatus !== 'none' || otherStatus !== 'none'
                    ? 'bg-zinc-50 dark:bg-zinc-800/70 border-zinc-300 dark:border-zinc-700'
                    : 'bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50'
                } ${isToday ? 'ring-2 ring-emerald-500' : ''}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs sm:text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    {date.getDate()}
                  </span>
                  {isMatch ? (
                    <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-1 rounded">
                      🎉 Match
                    </span>
                  ) : null}
                </div>

                {/* 2-Person Visual Indicators */}
                <div className="flex items-center justify-between w-full pt-1">
                  <div className="flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${myStatusInfo.dot}`} title={`${myName}: ${myStatusInfo.label}`} />
                    <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">{myName.slice(0, 1)}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">{otherName.slice(0, 1)}</span>
                    <span className={`w-2 h-2 rounded-full ${otherStatusInfo.dot}`} title={`${otherName}: ${otherStatusInfo.label}`} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Quick Action Drawer */}
      {selectedDay && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {selectedDay.dayName}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {selectedDay.dayNumber}. {selectedDay.monthName} {currentMonth.getFullYear()}
              </h3>
            </div>
            <button
              onClick={() => setSelectedDay(null)}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Partner Status Box */}
          <div className="mb-4 p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-zinc-400" />
              {otherName}:
            </span>
            <span className={`font-bold px-2 py-0.5 rounded-md ${getStatusDetails(selectedDay.otherAvailability?.status).badgeBg}`}>
              {getStatusDetails(selectedDay.otherAvailability?.status).emoji} {getStatusDetails(selectedDay.otherAvailability?.status).label}
            </span>
          </div>

          <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-2">
            Status für {myName} wählen:
          </label>

          <div className="grid grid-cols-3 gap-2 mb-3">
            <button
              onClick={() => handleStatusSelectInModal('available')}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30 hover:bg-emerald-700 transition"
            >
              <Check className="w-4 h-4" />
              Frei / Zeit
            </button>
            <button
              onClick={() => handleStatusSelectInModal('maybe')}
              className="py-2.5 px-3 rounded-xl bg-amber-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/30 hover:bg-amber-600 transition"
            >
              <HelpCircle className="w-4 h-4" />
              Vielleicht
            </button>
            <button
              onClick={() => handleStatusSelectInModal('busy')}
              className="py-2.5 px-3 rounded-xl bg-rose-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/30 hover:bg-rose-700 transition"
            >
              <X className="w-4 h-4" />
              Keine Zeit
            </button>
          </div>

          {/* If Vielleicht or Keine Zeit was tapped, show reason chips right here */}
          {activeQuickCommentStatus && (
            <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 mb-3 animate-in fade-in">
              <span className="text-[11px] font-bold text-zinc-500 block">
                Grund / Kommentar hinzufügen ({activeQuickCommentStatus === 'busy' ? 'Keine Zeit' : 'Vielleicht'}):
              </span>
              <div className="flex flex-wrap gap-1">
                {(activeQuickCommentStatus === 'busy' ? BUSY_PRESETS : MAYBE_PRESETS).map((p) => (
                  <button
                    key={p}
                    onClick={() => handleApplyReason(p)}
                    className="text-[11px] px-2 py-0.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-amber-100 dark:hover:bg-amber-950 hover:text-amber-800 dark:hover:text-amber-300 transition"
                  >
                    + {p}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={quickCommentInput}
                  onChange={(e) => setQuickCommentInput(e.target.value)}
                  placeholder="Eigener Grund (z.B. ab 18h)..."
                  className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-2.5 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
                <button
                  onClick={() => {
                    onSetStatus(selectedDay.dateStr, activeQuickCommentStatus, quickCommentInput.trim());
                    setSelectedDay(null);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 transition shadow-sm"
                >
                  Speichern
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            <button
              onClick={() => {
                onOpenNoteModal(selectedDay);
                setSelectedDay(null);
              }}
              className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-medium"
            >
              <StickyNote className="w-3.5 h-3.5" />
              {selectedDay.myAvailability?.note ? 'Notiz bearbeiten' : 'Notiz hinzufügen'}
            </button>
            {selectedDay.myAvailability?.status && selectedDay.myAvailability.status !== 'none' && (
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