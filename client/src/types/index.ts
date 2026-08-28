export type AvailabilityStatus = 'available' | 'maybe' | 'busy' | 'none';

export interface Profile {
  id: number;
  name: string;
  color: string;
  is_default: boolean;
  created_at?: string;
}

export interface Availability {
  id?: number;
  profile_id: number;
  date: string; // YYYY-MM-DD
  status: AvailabilityStatus;
  note: string;
  updated_at?: string;
}

export interface WeekendDay {
  date: Date;
  dateStr: string; // YYYY-MM-DD
  dayName: 'Samstag' | 'Sonntag';
  dayShort: 'Sa' | 'So';
  dayNumber: number;
  monthName: string;
  isPast: boolean;
  isToday: boolean;
  availability?: Availability;
}

export interface Weekend {
  id: string; // e.g. "2026-08-29_2026-08-30"
  saturday: WeekendDay;
  sunday: WeekendDay;
  label: string; // e.g. "29. – 30. Aug 2026"
  relativeLabel?: string; // e.g. "Dieses Wochenende", "Nächstes Wochenende"
  monthName: string;
  year: number;
}
