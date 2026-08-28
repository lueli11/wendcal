import { Router } from 'express';
import { getProfiles, createProfile, updateProfile, deleteProfile } from '../db/index.js';

const router = Router();

// GET /api/profiles
router.get('/', async (req, res) => {
  try {
    const profiles = await getProfiles();
    res.json(profiles);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/profiles
router.post('/', async (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Name ist erforderlich' });
    }
    const profile = await createProfile(name.trim(), color || 'emerald');
    res.status(201).json(profile);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/profiles/:id
router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { name, color } = req.body;
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Ungültige Profil-ID' });
    }
    const updated = await updateProfile(id, name, color);
    if (!updated) {
      return res.status(404).json({ error: 'Profil nicht gefunden' });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/profiles/:id
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Ungültige Profil-ID' });
    }
    const success = await deleteProfile(id);
    if (!success) {
      return res.status(400).json({ error: 'Standardprofil kann nicht gelöscht werden' });
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
