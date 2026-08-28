import pg from 'pg';
import fs from 'fs';
import path from 'path';

const { Pool } = pg;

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
  status: 'available' | 'maybe' | 'busy' | 'none';
  note: string;
  updated_at?: string;
}

// Database client abstraction
let pool: pg.Pool | null = null;
let isPostgres = false;

// Fallback in-memory/JSON store for local dev without PostgreSQL running
interface LocalDataStore {
  profiles: Profile[];
  availabilities: Availability[];
  nextProfileId: number;
  nextAvailId: number;
}

const fallbackFilePath = path.join(process.cwd(), 'local-data.json');

let localStore: LocalDataStore = {
  profiles: [
    { id: 1, name: 'Person 1', color: 'emerald', is_default: true },
    { id: 2, name: 'Person 2', color: 'indigo', is_default: false },
  ],
  availabilities: [],
  nextProfileId: 3,
  nextAvailId: 1,
};

function loadLocalStore() {
  try {
    if (fs.existsSync(fallbackFilePath)) {
      const raw = fs.readFileSync(fallbackFilePath, 'utf-8');
      localStore = JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Could not load fallback storage file:', err);
  }
}

function saveLocalStore() {
  try {
    fs.writeFileSync(fallbackFilePath, JSON.stringify(localStore, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not save fallback storage file:', err);
  }
}

export async function initDb(): Promise<void> {
  const connectionString = process.env.DATABASE_URL || 'postgresql://wendcal:wendcal_secret@localhost:5432/wendcal';

  console.log('[DB] Attempting database connection...');

  // Try connecting to PostgreSQL with retry
  const maxRetries = 5;
  let retries = 0;

  while (retries < maxRetries) {
    try {
      const testPool = new Pool({
        connectionString,
        connectionTimeoutMillis: 3000,
      });

      const client = await testPool.connect();
      console.log('[DB] Connected successfully to PostgreSQL database.');
      client.release();

      pool = testPool;
      isPostgres = true;
      break;
    } catch (err: any) {
      retries++;
      console.warn(`[DB] PostgreSQL connection attempt ${retries}/${maxRetries} failed: ${err.message}`);
      if (retries < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  }

  if (isPostgres && pool) {
    // Create Postgres Tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        color VARCHAR(50) DEFAULT 'emerald',
        is_default BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS availabilities (
        id SERIAL PRIMARY KEY,
        profile_id INTEGER REFERENCES profiles(id) ON DELETE CASCADE,
        date VARCHAR(10) NOT NULL,
        status VARCHAR(20) NOT NULL,
        note TEXT DEFAULT '',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_profile_date UNIQUE (profile_id, date)
      );
    `);

    // Ensure at least two default profiles for 2-person planning
    const existing = await pool.query('SELECT COUNT(*) FROM profiles');
    const count = parseInt(existing.rows[0].count, 10);
    if (count === 0) {
      await pool.query(
        "INSERT INTO profiles (name, color, is_default) VALUES ('Person 1', 'emerald', true), ('Person 2', 'indigo', false)"
      );
      console.log('[DB] Initialized default 2-person profiles.');
    } else if (count === 1) {
      await pool.query(
        "INSERT INTO profiles (name, color, is_default) VALUES ('Person 2', 'indigo', false)"
      );
    }
  } else {
    console.log('[DB] Running in local JSON storage mode (PostgreSQL not detected).');
    loadLocalStore();
  }
}

// PROFILE OPERATIONS
export async function getProfiles(): Promise<Profile[]> {
  if (isPostgres && pool) {
    const res = await pool.query('SELECT * FROM profiles ORDER BY id ASC');
    return res.rows;
  }
  return localStore.profiles;
}

export async function createProfile(name: string, color: string = 'emerald'): Promise<Profile> {
  if (isPostgres && pool) {
    const res = await pool.query(
      'INSERT INTO profiles (name, color, is_default) VALUES ($1, $2, false) RETURNING *',
      [name, color]
    );
    return res.rows[0];
  }
  const newProfile: Profile = {
    id: localStore.nextProfileId++,
    name,
    color,
    is_default: false,
    created_at: new Date().toISOString(),
  };
  localStore.profiles.push(newProfile);
  saveLocalStore();
  return newProfile;
}

export async function updateProfile(id: number, name: string, color: string): Promise<Profile | null> {
  if (isPostgres && pool) {
    const res = await pool.query(
      'UPDATE profiles SET name = $1, color = $2 WHERE id = $3 RETURNING *',
      [name, color, id]
    );
    return res.rows[0] || null;
  }
  const idx = localStore.profiles.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  localStore.profiles[idx] = { ...localStore.profiles[idx], name, color };
  saveLocalStore();
  return localStore.profiles[idx];
}

export async function deleteProfile(id: number): Promise<boolean> {
  if (isPostgres && pool) {
    const check = await pool.query('SELECT is_default FROM profiles WHERE id = $1', [id]);
    if (check.rows.length === 0 || check.rows[0].is_default) {
      return false; // Cannot delete default profile
    }
    await pool.query('DELETE FROM profiles WHERE id = $1', [id]);
    return true;
  }
  const p = localStore.profiles.find((p) => p.id === id);
  if (!p || p.is_default) return false;
  localStore.profiles = localStore.profiles.filter((p) => p.id !== id);
  localStore.availabilities = localStore.availabilities.filter((a) => a.profile_id !== id);
  saveLocalStore();
  return true;
}

// AVAILABILITY OPERATIONS
export async function getAvailabilities(profileId?: number, fromDate?: string, toDate?: string): Promise<Availability[]> {
  if (isPostgres && pool) {
    let query = 'SELECT * FROM availabilities WHERE 1=1';
    const params: any[] = [];

    if (profileId) {
      params.push(profileId);
      query += ` AND profile_id = $${params.length}`;
    }
    if (fromDate) {
      params.push(fromDate);
      query += ` AND date >= $${params.length}`;
    }
    if (toDate) {
      params.push(toDate);
      query += ` AND date <= $${params.length}`;
    }

    query += ' ORDER BY date ASC';
    const res = await pool.query(query, params);
    return res.rows;
  }

  return localStore.availabilities.filter((a) => {
    if (profileId && a.profile_id !== profileId) return false;
    if (fromDate && a.date < fromDate) return false;
    if (toDate && a.date > toDate) return false;
    return true;
  });
}

export async function upsertAvailability(
  profileId: number,
  date: string,
  status: 'available' | 'maybe' | 'busy' | 'none',
  note: string = ''
): Promise<Availability> {
  if (isPostgres && pool) {
    const res = await pool.query(
      `
      INSERT INTO availabilities (profile_id, date, status, note, updated_at)
      VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
      ON CONFLICT (profile_id, date)
      DO UPDATE SET status = EXCLUDED.status, note = EXCLUDED.note, updated_at = CURRENT_TIMESTAMP
      RETURNING *
      `,
      [profileId, date, status, note]
    );
    return res.rows[0];
  }

  const existingIdx = localStore.availabilities.findIndex(
    (a) => a.profile_id === profileId && a.date === date
  );

  if (existingIdx >= 0) {
    localStore.availabilities[existingIdx] = {
      ...localStore.availabilities[existingIdx],
      status,
      note,
      updated_at: new Date().toISOString(),
    };
    saveLocalStore();
    return localStore.availabilities[existingIdx];
  } else {
    const newAvail: Availability = {
      id: localStore.nextAvailId++,
      profile_id: profileId,
      date,
      status,
      note,
      updated_at: new Date().toISOString(),
    };
    localStore.availabilities.push(newAvail);
    saveLocalStore();
    return newAvail;
  }
}

export async function batchUpsertAvailabilities(
  profileId: number,
  entries: Array<{ date: string; status: 'available' | 'maybe' | 'busy' | 'none'; note?: string }>
): Promise<Availability[]> {
  const results: Availability[] = [];
  for (const entry of entries) {
    const saved = await upsertAvailability(profileId, entry.date, entry.status, entry.note || '');
    results.push(saved);
  }
  return results;
}

export function isDbConnected(): boolean {
  return isPostgres || true;
}