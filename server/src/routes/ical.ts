import { Router } from 'express';
import { getAvailabilities, getProfiles } from '../db/index.js';

const router = Router();

// Helper to format date YYYYMMDD for iCal all-day events
function formatIcalDate(dateStr: string): string {
  return dateStr.replace(/-/g, '');
}

// Helper to format date + 1 day for DTEND
function getNextDayIcalDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

// GET /api/ical?profileId=...
router.get('/', async (req, res) => {
  try {
    const profileId = req.query.profileId ? parseInt(req.query.profileId as string, 10) : undefined;
    const profiles = await getProfiles();
    const targetProfile = profiles.find((p) => (profileId ? p.id === profileId : p.is_default)) || profiles[0];

    const availabilities = await getAvailabilities(targetProfile ? targetProfile.id : undefined);
    
    // Filter only days with 'available' or 'maybe'
    const activeEntries = availabilities.filter((a) => a.status === 'available' || a.status === 'maybe');

    const calName = targetProfile ? `WendCal - ${targetProfile.name}` : 'WendCal Freie Wochenenden';

    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//WendCal//Weekend Planner//DE',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${calName}`,
      'X-WR-TIMEZONE:Europe/Berlin',
    ];

    for (const item of activeEntries) {
      const dtstart = formatIcalDate(item.date);
      const dtend = getNextDayIcalDate(item.date);
      const summary = item.status === 'available' ? '?? Zeit / Verfügbar' : '?? Vielleicht Zeit';
      const description = item.note ? `Notiz: ${item.note}` : 'Wochenend-Verfügbarkeit';

      icsContent.push(
        'BEGIN:VEVENT',
        `UID:wendcal-${targetProfile ? targetProfile.id : 1}-${item.date}@wendcal`,
        `DTSTAMP:${formatIcalDate(new Date().toISOString().slice(0, 10))}T120000Z`,
        `DTSTART;VALUE=DATE:${dtstart}`,
        `DTEND;VALUE=DATE:${dtend}`,
        `SUMMARY:${summary}`,
        `DESCRIPTION:${description}`,
        'STATUS:CONFIRMED',
        'TRANSP:TRANSPARENT',
        'END:VEVENT'
      );
    }

    icsContent.push('END:VCALENDAR');

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="wendcal-${targetProfile ? targetProfile.id : 'all'}.ics"`);
    res.send(icsContent.join('\r\n'));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
