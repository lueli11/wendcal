import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Availability, AvailabilityStatus, Profile } from '../types';

export function useWendcal() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<number | null>(null);
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active profile object
  const activeProfile = useMemo(() => {
    return profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;
  }, [profiles, activeProfileId]);

  // Fast map lookup: dateStr -> Availability
  const availMap = useMemo(() => {
    const map = new Map<string, Availability>();
    for (const a of availabilities) {
      if (!activeProfileId || a.profile_id === activeProfileId) {
        map.set(a.date, a);
      }
    }
    return map;
  }, [availabilities, activeProfileId]);

  // Load profiles
  const fetchProfiles = useCallback(async () => {
    try {
      const res = await fetch('/api/profiles');
      if (!res.ok) throw new Error('Fehler beim Laden der Profile');
      const data: Profile[] = await res.json();
      setProfiles(data);
      if (data.length > 0 && !activeProfileId) {
        const defaultProfile = data.find((p) => p.is_default) || data[0];
        setActiveProfileId(defaultProfile.id);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    }
  }, [activeProfileId]);

  // Load availabilities
  const fetchAvailabilities = useCallback(async () => {
    try {
      setLoading(true);
      const url = activeProfileId
        ? `/api/availabilities?profileId=${activeProfileId}`
        : '/api/availabilities';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Fehler beim Laden der Verfügbarkeiten');
      const data: Availability[] = await res.json();
      setAvailabilities(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [activeProfileId]);

  // Initial load
  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  useEffect(() => {
    if (activeProfileId) {
      fetchAvailabilities();
    }
  }, [activeProfileId, fetchAvailabilities]);

  // Set single date status (with optimistic update)
  const setStatus = async (dateStr: string, status: AvailabilityStatus, note?: string) => {
    if (!activeProfile) return;
    const currentNote = note !== undefined ? note : (availMap.get(dateStr)?.note || '');

    // Optimistic UI update
    setAvailabilities((prev) => {
      const filtered = prev.filter((a) => !(a.profile_id === activeProfile.id && a.date === dateStr));
      return [
        ...filtered,
        {
          profile_id: activeProfile.id,
          date: dateStr,
          status,
          note: currentNote,
        },
      ];
    });

    try {
      setSaving(true);
      const res = await fetch('/api/availabilities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: activeProfile.id,
          date: dateStr,
          status,
          note: currentNote,
        }),
      });
      if (!res.ok) throw new Error('Speichern fehlgeschlagen');
      const saved: Availability = await res.json();
      // Replace with server response
      setAvailabilities((prev) => {
        const filtered = prev.filter((a) => !(a.profile_id === activeProfile.id && a.date === dateStr));
        return [...filtered, saved];
      });
    } catch (err: any) {
      console.error(err);
      fetchAvailabilities();
    } finally {
      setSaving(false);
    }
  };

  // Batch update for entire weekend
  const setWeekendStatus = async (
    satDateStr: string,
    sunDateStr: string,
    status: AvailabilityStatus
  ) => {
    if (!activeProfile) return;

    const satNote = availMap.get(satDateStr)?.note || '';
    const sunNote = availMap.get(sunDateStr)?.note || '';

    // Optimistic update
    setAvailabilities((prev) => {
      const filtered = prev.filter(
        (a) =>
          !(
            a.profile_id === activeProfile.id &&
            (a.date === satDateStr || a.date === sunDateStr)
          )
      );
      return [
        ...filtered,
        { profile_id: activeProfile.id, date: satDateStr, status, note: satNote },
        { profile_id: activeProfile.id, date: sunDateStr, status, note: sunNote },
      ];
    });

    try {
      setSaving(true);
      const res = await fetch('/api/availabilities/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: activeProfile.id,
          entries: [
            { date: satDateStr, status, note: satNote },
            { date: sunDateStr, status, note: sunNote },
          ],
        }),
      });
      if (!res.ok) throw new Error('Batch-Speichern fehlgeschlagen');
      const savedList: Availability[] = await res.json();
      setAvailabilities((prev) => {
        const filtered = prev.filter(
          (a) =>
            !(
              a.profile_id === activeProfile.id &&
              (a.date === satDateStr || a.date === sunDateStr)
            )
        );
        return [...filtered, ...savedList];
      });
    } catch (err: any) {
      console.error(err);
      fetchAvailabilities();
    } finally {
      setSaving(false);
    }
  };

  // Add profile
  const addProfile = async (name: string, color: string = 'emerald') => {
    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color }),
      });
      if (!res.ok) throw new Error('Profil konnte nicht erstellt werden');
      const created: Profile = await res.json();
      setProfiles((prev) => [...prev, created]);
      setActiveProfileId(created.id);
      return created;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  // Delete profile
  const removeProfile = async (id: number) => {
    try {
      const res = await fetch(`/api/profiles/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Profil konnte nicht gelöscht werden');
      setProfiles((prev) => prev.filter((p) => p.id !== id));
      if (activeProfileId === id) {
        const remaining = profiles.filter((p) => p.id !== id);
        if (remaining.length > 0) {
          setActiveProfileId(remaining[0].id);
        }
      }
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  return {
    profiles,
    activeProfile,
    activeProfileId,
    setActiveProfileId,
    availabilities,
    availMap,
    loading,
    saving,
    error,
    setStatus,
    setWeekendStatus,
    addProfile,
    removeProfile,
    refetch: fetchAvailabilities,
  };
}
