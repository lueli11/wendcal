import {
  format,
  eachWeekendOfInterval,
  isSaturday,
  addDays,
  subDays,
  isSameDay,
  isBefore,
  startOfDay,
  differenceInCalendarWeeks,
  addMonths,
} from 'date-fns';
import { de } from 'date-fns/locale';
import type {
  Availability,
  AvailabilityStatus,
  DuoMatchStatus,
  Profile,
  Weekend,
  WeekendDay,
} from '../types';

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

export function computeDayMatchStatus(
  myAvail?: Availability,
  otherAvail?: Availability
): DuoMatchStatus {
  const s1 = myAvail?.status || 'none';
  const s2 = otherAvail?.status || 'none';

  if (s1 === 'none' || s2 === 'none') {
    return 'pending';
  }
  if (s1 === 'available' && s2 === 'available') {
    return 'both_available';
  }
  if ((s1 === 'available' && s2 === 'maybe') || (s1 === 'maybe' && s2 === 'available') || (s1 === 'maybe' && s2 === 'maybe')) {
    return 'partial_match';
  }
  if (s1 === 'busy' && s2 === 'busy') {
    return 'both_busy';
  }
  return 'one_available';
}

export function computeWeekendMatchStatus(
  satMatch: DuoMatchStatus,
  sunMatch: DuoMatchStatus
): DuoMatchStatus {
  if (satMatch === 'both_available' && sunMatch === 'both_available') {
    return 'both_available';
  }
  if (satMatch === 'both_available' || sunMatch === 'both_available' || satMatch === 'partial_match' || sunMatch === 'partial_match') {
    return 'partial_match';
  }
  if (satMatch === 'both_busy' && sunMatch === 'both_busy') {
    return 'both_busy';
  }
  if (satMatch === 'pending' || sunMatch === 'pending') {
    return 'pending';
  }
  return 'one_available';
}

export function buildWeekendDay(
  date: Date,
  allAvailabilitiesMap: Map<string, Availability>,
  myProfileId: number | null,
  otherProfileId: number | null
): WeekendDay {
  const today = startOfDay(new Date());
  const dateStr = formatDateStr(date);
  const isSat = isSaturday(date);

  const myKey = myProfileId ? `${myProfileId}:${dateStr}` : `1:${dateStr}`;
  const otherKey = otherProfileId ? `${otherProfileId}:${dateStr}` : `2:${dateStr}`;

  const myAvailability = allAvailabilitiesMap.get(myKey) || (myProfileId ? allAvailabilitiesMap.get(dateStr) : undefined);
  const otherAvailability = allAvailabilitiesMap.get(otherKey);

  const allAvails: { [key: number]: Availability } = {};
  if (myProfileId && myAvailability) allAvails[myProfileId] = myAvailability;
  if (otherProfileId && otherAvailability) allAvails[otherProfileId] = otherAvailability;

  const matchStatus = computeDayMatchStatus(myAvailability, otherAvailability);

  return {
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
}

export function getWeekendsForInterval(
  start: Date,
  end: Date,
  allAvailabilitiesMap: Map<string, Availability>,
  myProfileId: number | null,
  otherProfileId: number | null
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

      const satDay = buildWeekendDay(saturday, allAvailabilitiesMap, myProfileId, otherProfileId);
      const sunDay = buildWeekendDay(sunday, allAvailabilitiesMap, myProfileId, otherProfileId);

      const weekendMatchStatus = computeWeekendMatchStatus(satDay.matchStatus, sunDay.matchStatus);

      const sameMonth = saturday.getMonth() === sunday.getMonth();
      const label = sameMonth
        ? `${saturday.getDate()}. – ${sunday.getDate()}. ${format(saturday, 'MMM yyyy', { locale: de })}`
        : `${saturday.getDate()}. ${format(saturday, 'MMM', { locale: de })} – ${sunday.getDate()}. ${format(sunday, 'MMM yyyy', { locale: de })}`;

      weekends.push({
        id: `${satDateStr}_${sunDateStr}`,
        saturday: satDay,
        sunday: sunDay,
        label,
        relativeLabel: getRelativeWeekendLabel(saturday),
        monthName: format(saturday, 'MMMM', { locale: de }),
        year: saturday.getFullYear(),
        weekendMatchStatus,
      });
    }
  }

  return weekends;
}

export function getUpcomingWeekends(
  monthsAhead: number = 4,
  allAvailabilitiesMap: Map<string, Availability>,
  myProfileId: number | null,
  otherProfileId: number | null
): Weekend[] {
  const today = new Date();
  const start = subDays(today, 6);
  const end = addMonths(today, monthsAhead);
  return getWeekendsForInterval(start, end, allAvailabilitiesMap, myProfileId, otherProfileId);
}

export function getStatusDetails(status?: AvailabilityStatus) {
  switch (status) {
    case 'available':
      return {
        label: 'Frei / Zeit',
        shortLabel: 'Frei',
        emoji: '🟢',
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
        emoji: '🟡',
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
        emoji: '🔴',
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
        emoji: '⚪',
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
  profiles: Profile[]
): string {
  const p1 = profiles[0]?.name || 'Person 1';
  const p2 = profiles[1]?.name || 'Person 2';

  const futureWeekends = weekends.filter((w) => !w.sunday.isPast);
  const matchWeekends = futureWeekends.filter(
    (w) => w.weekendMatchStatus === 'both_available' || w.weekendMatchStatus === 'partial_match'
  );

  let text = `📅 *Wochenend-Abgleich (${p1} & ${p2})*\n\n`;

  if (matchWeekends.length === 0) {
    text += `Aktuell gibt es noch keine gemeinsamen freien Wochenenden.\n`;
  } else {
    text += `🎉 *Gemeinsame freie Termine:*\n`;
    for (const w of matchWeekends) {
      if (w.weekendMatchStatus === 'both_available') {
        text += `🟢 *${w.label}*: Beide ganzes Wochenende frei! 🎉\n`;
      } else {
        text += `🗓 *${w.label}*:\n`;
        const sat1 = w.saturday.myAvailability?.status === 'available' ? '🟢' : w.saturday.myAvailability?.status === 'maybe' ? '🟡' : '🔴';
        const sat2 = w.saturday.otherAvailability?.status === 'available' ? '🟢' : w.saturday.otherAvailability?.status === 'maybe' ? '🟡' : '🔴';
        const sun1 = w.sunday.myAvailability?.status === 'available' ? '🟢' : w.sunday.myAvailability?.status === 'maybe' ? '🟡' : '🔴';
        const sun2 = w.sunday.otherAvailability?.status === 'available' ? '🟢' : w.sunday.otherAvailability?.status === 'maybe' ? '🟡' : '🔴';

        text += `  - Sa ${w.saturday.dayNumber}.: ${p1} ${sat1} | ${p2} ${sat2}\n`;
        text += `  - So ${w.sunday.dayNumber}.: ${p1} ${sun1} | ${p2} ${sun2}\n`;
      }
    }
  }

  text += `\n🔗 Aktualisiert über WendCal`;
  return text;
}
