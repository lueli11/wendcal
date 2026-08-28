import React from 'react';
import {
  Check,
  HelpCircle,
  X,
  RotateCcw,
  MessageSquarePlus,
  StickyNote,
  Sparkles,
} from 'lucide-react';
import type { AvailabilityStatus, Weekend, WeekendDay } from '../types';
import { getStatusDetails } from '../utils/calendar';

interface WeekendCardProps {
  weekend: Weekend;
  onSetStatus: (dateStr: string, status: AvailabilityStatus) => void;
  onSetWeekendStatus: (satDateStr: string, sunDateStr: string, status: AvailabilityStatus) => void;
  onOpenNoteModal: (day: WeekendDay) => void;
}

export const WeekendCard: React.FC<WeekendCardProps> = ({
  weekend,
  onSetStatus,
  onSetWeekendStatus,
  onOpenNoteModal,
}) => {
  const { saturday, sunday, label, relativeLabel } = weekend;

  const satStatus = saturday.availability?.status || 'none';
  const sunStatus = sunday.availability?.status || 'none';

  const isWholeWeekendFree = satStatus === 'available' && sunStatus === 'available';
  const isWholeWeekendBusy = satStatus === 'busy' && sunStatus === 'busy';

  const renderDayColumn = (day: WeekendDay) => {
    const status = day.availability?.status || 'none';
    const statusInfo = getStatusDetails(status);
    const note = day.availability?.note;

    return (
      <div
        className={`flex-1 p-3.5 sm:p-4 rounded-xl border transition-all ${
          status !== 'none'
            ? `${statusInfo.bg} ${statusInfo.border} shadow-sm`
            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
        } ${day.isToday ? 'ring-2 ring-emerald-500/50' : ''}`}
      >
        {/* Day Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
              {day.dayName}
            </span>
            <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
              {day.dayNumber}. {day.monthName}
            </span>
            {day.isToday && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-500 text-white">
                Heute
              </span>
            )}
          </div>

          {/* Note button */}
          <button
            onClick={() => onOpenNoteModal(day)}
            title={note ? `Notiz: ${note}` : 'Notiz hinzufügen'}
            className={`p-1.5 rounded-lg text-xs flex items-center gap-1 transition ${
              note
                ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 font-medium'
                : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            {note ? (
              <>
                <StickyNote className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="max-w-[100px] truncate text-[11px]">{note}</span>
              </>
            ) : (
              <MessageSquarePlus className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* 1-Tap Status Selector Buttons */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {/* Frei */}
          <button
            onClick={() => onSetStatus(day.dateStr, status === 'available' ? 'none' : 'available')}
            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              status === 'available'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-[1.02]'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 border border-transparent hover:border-emerald-200 dark:hover:border-emerald-800'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Zeit</span>
          </button>

          {/* Vielleicht */}
          <button
            onClick={() => onSetStatus(day.dateStr, status === 'maybe' ? 'none' : 'maybe')}
            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              status === 'maybe'
                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 scale-[1.02]'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 hover:text-amber-700 dark:hover:text-amber-300 border border-transparent hover:border-amber-200 dark:hover:border-amber-800'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Vielleicht</span>
          </button>

          {/* Keine Zeit */}
          <button
            onClick={() => onSetStatus(day.dateStr, status === 'busy' ? 'none' : 'busy')}
            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              status === 'busy'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 scale-[1.02]'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300 border border-transparent hover:border-rose-200 dark:hover:border-rose-800'
            }`}
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Verplant</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 ${
        isWholeWeekendFree
          ? 'bg-gradient-to-b from-emerald-500/5 to-transparent border-emerald-500/30 dark:border-emerald-500/30 shadow-sm'
          : isWholeWeekendBusy
          ? 'bg-gradient-to-b from-rose-500/5 to-transparent border-rose-500/30 dark:border-rose-500/30'
          : 'bg-white dark:bg-zinc-900/90 border-zinc-200 dark:border-zinc-800/90 shadow-sm'
      } p-4 sm:p-5`}
    >
      {/* Weekend Meta Header */}
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h3 className="font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
            {label}
          </h3>
          {relativeLabel && (
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                relativeLabel === 'Dieses Wochenende'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold animate-pulse'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {relativeLabel}
            </span>
          )}
        </div>

        {/* Overall Status Badge */}
        {isWholeWeekendFree && (
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500 text-white flex items-center gap-1 shadow-sm">
            <Sparkles className="w-3 h-3" /> Ganzes WE frei
          </span>
        )}
        {isWholeWeekendBusy && (
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-600 text-white flex items-center gap-1 shadow-sm">
            <X className="w-3 h-3" /> Ganzes WE verplant
          </span>
        )}
      </div>

      {/* Saturday & Sunday Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-3">
        {renderDayColumn(saturday)}
        {renderDayColumn(sunday)}
      </div>

      {/* Quick Weekend Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800/70 text-xs">
        <span className="text-zinc-400 dark:text-zinc-500 font-medium">Schnellaktion:</span>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => onSetWeekendStatus(saturday.dateStr, sunday.dateStr, 'available')}
            className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-medium transition"
          >
            Beide Tage frei
          </button>
          <button
            onClick={() => onSetWeekendStatus(saturday.dateStr, sunday.dateStr, 'busy')}
            className="px-2.5 py-1 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 font-medium transition"
          >
            Beide verplant
          </button>
          {(satStatus !== 'none' || sunStatus !== 'none') && (
            <button
              onClick={() => onSetWeekendStatus(saturday.dateStr, sunday.dateStr, 'none')}
              title="Zurücksetzen"
              className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
