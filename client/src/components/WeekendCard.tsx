import React from 'react';
import {
  Check,
  HelpCircle,
  X,
  RotateCcw,
  MessageSquarePlus,
  StickyNote,
  Sparkles,
  Users,
  Clock,
} from 'lucide-react';
import type { AvailabilityStatus, Profile, Weekend, WeekendDay } from '../types';
import { getStatusDetails } from '../utils/calendar';

interface WeekendCardProps {
  weekend: Weekend;
  myProfile: Profile | null;
  otherProfile: Profile | null;
  onSetStatus: (dateStr: string, status: AvailabilityStatus) => void;
  onSetWeekendStatus: (satDateStr: string, sunDateStr: string, status: AvailabilityStatus) => void;
  onOpenNoteModal: (day: WeekendDay) => void;
}

export const WeekendCard: React.FC<WeekendCardProps> = ({
  weekend,
  myProfile,
  otherProfile,
  onSetStatus,
  onSetWeekendStatus,
  onOpenNoteModal,
}) => {
  const { saturday, sunday, label, relativeLabel, weekendMatchStatus } = weekend;

  const myName = myProfile?.name || 'Ich';
  const otherName = otherProfile?.name || 'Partner/in';

  const isBothWholeWeekendFree = weekendMatchStatus === 'both_available';

  const renderDayColumn = (day: WeekendDay) => {
    const myStatus = day.myAvailability?.status || 'none';
    const otherStatus = day.otherAvailability?.status || 'none';

    const otherStatusInfo = getStatusDetails(otherStatus);

    const myNote = day.myAvailability?.note;
    const otherNote = day.otherAvailability?.note;

    return (
      <div
        className={`flex-1 p-3.5 sm:p-4 rounded-2xl border transition-all ${
          day.matchStatus === 'both_available'
            ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/40 shadow-sm'
            : day.matchStatus === 'partial_match'
            ? 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-500/40'
            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
        } ${day.isToday ? 'ring-2 ring-emerald-500/50' : ''}`}
      >
        {/* Day Header */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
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

          {/* Match Status Tag */}
          {day.matchStatus === 'both_available' ? (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" /> Beide frei!
            </span>
          ) : day.matchStatus === 'partial_match' ? (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500 text-white flex items-center gap-1">
              <Clock className="w-3 h-3" /> Teilweise
            </span>
          ) : null}
        </div>

        {/* Partner Status Display */}
        <div className="mb-3 p-2 rounded-xl bg-zinc-100 dark:bg-zinc-950/80 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 truncate">
            <Users className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
            <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate">
              {otherName}:
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${otherStatusInfo.badgeBg}`}>
              {otherStatusInfo.emoji} {otherStatus === 'none' ? 'Noch offen' : otherStatusInfo.shortLabel}
            </span>
            {otherNote && (
              <span className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950 px-1 py-0.5 rounded truncate max-w-[80px]" title={otherNote}>
                {otherNote}
              </span>
            )}
          </div>
        </div>

        {/* My Status Controls Header */}
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
            Mein Status ({myName}):
          </span>

          <button
            onClick={() => onOpenNoteModal(day)}
            title={myNote ? `Notiz: ${myNote}` : 'Notiz hinzufügen'}
            className={`p-1 rounded-lg text-xs flex items-center gap-1 transition ${
              myNote
                ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 font-medium'
                : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            {myNote ? (
              <>
                <StickyNote className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="max-w-[80px] truncate text-[10px]">{myNote}</span>
              </>
            ) : (
              <span className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-600">
                <MessageSquarePlus className="w-3 h-3" /> Notiz
              </span>
            )}
          </button>
        </div>

        {/* 1-Tap Status Selector Buttons */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {/* Frei */}
          <button
            onClick={() => onSetStatus(day.dateStr, myStatus === 'available' ? 'none' : 'available')}
            className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              myStatus === 'available'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-[1.02]'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 border border-transparent hover:border-emerald-200 dark:hover:border-emerald-800'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Zeit</span>
          </button>

          {/* Vielleicht */}
          <button
            onClick={() => onSetStatus(day.dateStr, myStatus === 'maybe' ? 'none' : 'maybe')}
            className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              myStatus === 'maybe'
                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 scale-[1.02]'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 hover:text-amber-700 dark:hover:text-amber-300 border border-transparent hover:border-amber-200 dark:hover:border-amber-800'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Vielleicht</span>
          </button>

          {/* Keine Zeit */}
          <button
            onClick={() => onSetStatus(day.dateStr, myStatus === 'busy' ? 'none' : 'busy')}
            className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              myStatus === 'busy'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 scale-[1.02]'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300 border border-transparent hover:border-rose-200 dark:hover:border-rose-800'
            }`}
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Keine Zeit</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`rounded-3xl border transition-all duration-200 ${
        isBothWholeWeekendFree
          ? 'bg-gradient-to-b from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/40 shadow-md shadow-emerald-500/10'
          : weekendMatchStatus === 'partial_match'
          ? 'bg-gradient-to-b from-amber-500/5 to-transparent border-amber-500/30'
          : 'bg-white dark:bg-zinc-900/90 border-zinc-200 dark:border-zinc-800/90 shadow-sm'
      } p-4 sm:p-5`}
    >
      {/* Weekend Meta Header */}
      <div className="flex items-center justify-between gap-3 mb-3.5 flex-wrap">
        <div className="flex items-center gap-2.5">
          <h3 className="font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
            {label}
          </h3>
          {relativeLabel && (
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                relativeLabel === 'Dieses Wochenende'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 animate-pulse'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {relativeLabel}
            </span>
          )}
        </div>

        {/* Overall Status Badge */}
        {isBothWholeWeekendFree ? (
          <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-600 text-white flex items-center gap-1.5 shadow-md shadow-emerald-600/20">
            <Sparkles className="w-3.5 h-3.5" /> Beide ganzes WE frei! 🎉
          </span>
        ) : weekendMatchStatus === 'partial_match' ? (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500 text-white flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Teilweise Überschneidung
          </span>
        ) : null}
      </div>

      {/* Saturday & Sunday Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-3">
        {renderDayColumn(saturday)}
        {renderDayColumn(sunday)}
      </div>

      {/* Quick Weekend Actions */}
      <div className="flex items-center justify-between pt-2.5 border-t border-zinc-100 dark:border-zinc-800/70 text-xs">
        <span className="text-zinc-400 dark:text-zinc-500 font-medium">Schnellaktion ({myName}):</span>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => onSetWeekendStatus(saturday.dateStr, sunday.dateStr, 'available')}
            className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-semibold transition"
          >
            Ich habe ganzes WE Zeit
          </button>
          <button
            onClick={() => onSetWeekendStatus(saturday.dateStr, sunday.dateStr, 'busy')}
            className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 font-semibold transition"
          >
            Ich bin verplant
          </button>
          <button
            onClick={() => onSetWeekendStatus(saturday.dateStr, sunday.dateStr, 'none')}
            title="Zurücksetzen"
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
