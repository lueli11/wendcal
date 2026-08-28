import { Router } from 'express';
import { getAvailabilities, upsertAvailability, batchUpsertAvailabilities } from '../db/index.js';

const router = Router();

// GET /api/availabilities
router.get('/', async (req, res) => {
  try {
    const profileId = req.query.profileId ? parseInt(req.query.profileId as string, 10) : undefined;
    const fromDate = req.query.from as string | undefined;
    const toDate = req.query.to as string | undefined;

    const list = await getAvailabilities(profileId, fromDate, toDate);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/availabilities (single entry upsert)
router.post('/', async (req, res) => {
  try {
    const { profileId, date, status, note } = req.body;

    if (!profileId || !date || !status) {
      return res.status(400).json({ error: 'profileId, date und status sind erforderlich' });
    }

    if (!['available', 'maybe', 'busy', 'none'].includes(status)) {
      return res.status(400).json({ error: 'Ungültiger Status' });
    }

    const saved = await upsertAvailability(
      parseInt(profileId, 10),
      date,
      status,
      note || ''
    );
    res.json(saved);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/availabilities/batch (batch upsert e.g. for whole weekend)
router.post('/batch', async (req, res) => {
  try {
    const { profileId, entries } = req.body;

    if (!profileId || !Array.isArray(entries)) {
      return res.status(400).json({ error: 'profileId und entries Array erforderlich' });
    }

    const savedList = await batchUpsertAvailabilities(parseInt(profileId, 10), entries);
    res.json(savedList);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
