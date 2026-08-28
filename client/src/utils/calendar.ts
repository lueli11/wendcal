import {
  format,
  eachWeekendOfInterval,
  isSaturday,
  addDays,
  subDays,
  startOfMonth,
  endOfMonth,
  isSameDay,
  isBefore,
  startOfDay,
  differenceInCalendarWeeks,
  addMonths,
} from 'date-fns';
import { de } from 'date-fns/locale';
import type { Availability, AvailabilityStatus, Weekend, WeekendDay } from '../types';

export function formatDateStr(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function parseDateStr(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatGermanDate(date: Date, pattern: string = 'd. MMMM yyyy'): string {
  return format(date, pattern, { locale: de });
}

export function getRelativeWeekendLabel(saturday: Date): string {
  const today = startOfDay(new Date());
  const sat = startOfDay(saturday);
  const sun = addDays(sat, 1);

  if (isSameDay(today, sat) || isSameDay(today, sun) || (isBefore(sat, today) && isBefore(today, addDays(sun, 1)))) {
    return 'Dieses Wochenende';
  }

  const weekDiff = differenceInCalendarWeeks(sat, today, { weekStartsOn: 1 });

  if (weekDiff === 1) {
    return 'Nächstes Wochenende';
  } else if (weekDiff === 2) {
    return 'In 2 Wochen';
  } else if (weekDiff > 2 && weekDiff < 12) {
    return `In ${weekDiff} Wochen`;
  } else if (weekDiff < 0) {
    return 'Vergangenes Wochenende';
  }
  return '';
}

export function buildWeekendDay(
  date: Date,
  availMap: Map<string, Availability>
): WeekendDay {
  const today = startOfDay(new Date());
  const dateStr = formatDateStr(date);
  const isSat = isSaturday(date);

  return {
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
}

export function getWeekendsForInterval(
  start: Date,
  end: Date,
  availMap: Map<string, Availability>
): Weekend[] {
  const allWeekendDays = eachWeekendOfInterval({ start, end });
  const weekends: Weekend[] = [];

  for (let i = 0; i < allWeekendDays.length; i++) {
    const current = allWeekendDays[i];
    if (isSaturday(current)) {
      const saturday = current;
      const sunday = addDays(saturday, 1);

      const satDateStr = formatDateStr(saturday);
      const sunDateStr = formatDateStr(sunday);

      const sameMonth = saturday.getMonth() === sunday.getMonth();
      const label = sameMonth
        ? `${saturday.getDate()}. – ${sunday.getDate()}. ${format(saturday, 'MMM yyyy', { locale: de })}`
        : `${saturday.getDate()}. ${format(saturday, 'MMM', { locale: de })} – ${sunday.getDate()}. ${format(sunday, 'MMM yyyy', { locale: de })}`;

      weekends.push({
        id: `${satDateStr}_${sunDateStr}`,
        saturday: buildWeekendDay(saturday, availMap),
        sunday: buildWeekendDay(sunday, availMap),
        label,
        relativeLabel: getRelativeWeekendLabel(saturday),
        monthName: format(saturday, 'MMMM', { locale: de }),
        year: saturday.getFullYear(),
      });
    }
  }

  return weekends;
}

export function getUpcomingWeekends(
  monthsAhead: number = 4,
  availMap: Map<string, Availability>
): Weekend[] {
  const today = new Date();
  const start = subDays(today, 6); // include current/last weekend for context
  const end = addMonths(today, monthsAhead);
  return getWeekendsForInterval(start, end, availMap);
}

export function getWeekendsForMonth(
  date: Date,
  availMap: Map<string, Availability>
): Weekend[] {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return getWeekendsForInterval(start, end, availMap);
}

export function getWeekendsForYear(
  year: number,
  availMap: Map<string, Availability>
): Weekend[] {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  return getWeekendsForInterval(start, end, availMap);
}

export function getStatusDetails(status?: AvailabilityStatus) {
  switch (status) {
    case 'available':
      return {
        label: 'Frei / Zeit',
        shortLabel: 'Frei',
        emoji: '??',
        bg: 'bg-emerald-500/15 dark:bg-emerald-500/20',
        border: 'border-emerald-500/40 dark:border-emerald-500/50',
        text: 'text-emerald-700 dark:text-emerald-400',
        badgeBg: 'bg-emerald-600 text-white',
        dot: 'bg-emerald-500',
      };
    case 'maybe':
      return {
        label: 'Vielleicht',
        shortLabel: 'Vielleicht',
        emoji: '??',
        bg: 'bg-amber-500/15 dark:bg-amber-500/20',
        border: 'border-amber-500/40 dark:border-amber-500/50',
        text: 'text-amber-700 dark:text-amber-400',
        badgeBg: 'bg-amber-500 text-white',
        dot: 'bg-amber-500',
      };
    case 'busy':
      return {
        label: 'Keine Zeit',
        shortLabel: 'Verplant',
        emoji: '??',
        bg: 'bg-rose-500/15 dark:bg-rose-500/20',
        border: 'border-rose-500/40 dark:border-rose-500/50',
        text: 'text-rose-700 dark:text-rose-400',
        badgeBg: 'bg-rose-600 text-white',
        dot: 'bg-rose-500',
      };
    case 'none':
    default:
      return {
        label: 'Offen',
        shortLabel: 'Offen',
        emoji: '?',
        bg: 'bg-zinc-100 dark:bg-zinc-800/60',
        border: 'border-zinc-200 dark:border-zinc-700/60',
        text: 'text-zinc-500 dark:text-zinc-400',
        badgeBg: 'bg-zinc-300 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200',
        dot: 'bg-zinc-400 dark:bg-zinc-600',
      };
  }
}

export function generateWhatsAppSummary(
  weekends: Weekend[],
  profileName: string = 'Ich'
): string {
  const futureWeekends = weekends.filter((w) => !w.sunday.isPast);
  const availableOrMaybe = futureWeekends.filter(
    (w) =>
      w.saturday.availability?.status === 'available' ||
      w.saturday.availability?.status === 'maybe' ||
      w.sunday.availability?.status === 'available' ||
      w.sunday.availability?.status === 'maybe'
  );

  if (availableOrMaybe.length === 0) {
    return `?? *Wochenend-Verfügbarkeit (${profileName})*\n\nAktuell sind noch keine freien Wochenenden eingetragen.`;
  }

  let text = `?? *Wochenend-Verfügbarkeit (${profileName})*\n\n`;

  for (const w of availableOrMaybe) {
    const satStatus = w.saturday.availability?.status;
    const sunStatus = w.sunday.availability?.status;
    const satNote = w.saturday.availability?.note ? ` (${w.saturday.availability.note})` : '';
    const sunNote = w.sunday.availability?.note ? ` (${w.sunday.availability.note})` : '';

    if (satStatus === 'available' && sunStatus === 'available') {
      text += `?? *${w.label}*: Ganzes Wochenende frei!`;
      if (satNote || sunNote) {
        text += ` [${satNote ? 'Sa' + satNote : ''}${satNote && sunNote ? ', ' : ''}${sunNote ? 'So' + sunNote : ''}]`;
      }
      text += '\n';
    } else {
      text += `?? *${w.label}*:\n`;
      if (satStatus === 'available' || satStatus === 'maybe') {
        const icon = satStatus === 'available' ? '??' : '??';
        text += `  ${icon} Sa ${w.saturday.dayNumber}.: ${satStatus === 'available' ? 'Frei' : 'Vielleicht'}${satNote}\n`;
      }
      if (sunStatus === 'available' || sunStatus === 'maybe') {
        const icon = sunStatus === 'available' ? '??' : '??';
        text += `  ${icon} So ${w.sunday.dayNumber}.: ${sunStatus === 'available' ? 'Frei' : 'Vielleicht'}${sunNote}\n`;
      }
    }
  }

  text += `\n?? Aktualisiert über WendCal`;
  return text;
}
