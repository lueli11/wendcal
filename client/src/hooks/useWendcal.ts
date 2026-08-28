import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Availability, AvailabilityStatus, Profile } from '../types';

export function useWendcal() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [myProfileId, setMyProfileId] = useState<number | null>(() => {
    const saved = localStorage.getItem('wendcal_my_user_id');
    return saved ? Number(saved) : null;
  });
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active / My Profile object
  const myProfile = useMemo(() => {
    return profiles.find((p) => p.id === myProfileId) || profiles[0] || null;
  }, [profiles, myProfileId]);

  // Other / Partner Profile object (for 2-person mode)
  const otherProfile = useMemo(() => {
    return profiles.find((p) => p.id !== myProfile?.id) || null;
  }, [profiles, myProfile]);

  // Fast map lookup: "profileId:dateStr" -> Availability, and "dateStr" -> My Availability
  const allAvailabilitiesMap = useMemo(() => {
    const map = new Map<string, Availability>();
    for (const a of availabilities) {
      map.set(`${a.profile_id}:${a.date}`, a);
      if (myProfile && a.profile_id === myProfile.id) {
        map.set(a.date, a);
      }
    }
    return map;
  }, [availabilities, myProfile]);

  // Switch active user & save to localStorage
  const switchUser = useCallback((id: number) => {
    setMyProfileId(id);
    localStorage.setItem('wendcal_my_user_id', String(id));
  }, []);

  // Load all profiles
  const fetchProfiles = useCallback(async () => {
    try {
      const res = await fetch('/api/profiles');
      if (!res.ok) throw new Error('Fehler beim Laden der Profile');
      const data: Profile[] = await res.json();
      setProfiles(data);

      if (data.length > 0) {
        const savedId = localStorage.getItem('wendcal_my_user_id');
        const validSaved = data.find((p) => p.id === Number(savedId));
        if (validSaved) {
          setMyProfileId(validSaved.id);
        } else {
          setMyProfileId(data[0].id);
          localStorage.setItem('wendcal_my_user_id', String(data[0].id));
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    }
  }, []);

  // Load all availabilities for both users
  const fetchAvailabilities = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/availabilities');
      if (!res.ok) throw new Error('Fehler beim Laden der Verfügbarkeiten');
      const data: Availability[] = await res.json();
      setAvailabilities(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchProfiles();
    fetchAvailabilities();
  }, [fetchProfiles, fetchAvailabilities]);

  // Set status for active user
  const setStatus = async (dateStr: string, status: AvailabilityStatus, note?: string) => {
    if (!myProfile) return;
    const currentNote = note !== undefined ? note : (allAvailabilitiesMap.get(`${myProfile.id}:${dateStr}`)?.note || '');

    // Optimistic UI update
    setAvailabilities((prev) => {
      const filtered = prev.filter((a) => !(a.profile_id === myProfile.id && a.date === dateStr));
      return [
        ...filtered,
        {
          profile_id: myProfile.id,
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
          profileId: myProfile.id,
          date: dateStr,
          status,
          note: currentNote,
        }),
      });
      if (!res.ok) throw new Error('Speichern fehlgeschlagen');
      const saved: Availability = await res.json();
      setAvailabilities((prev) => {
        const filtered = prev.filter((a) => !(a.profile_id === myProfile.id && a.date === dateStr));
        return [...filtered, saved];
      });
    } catch (err: any) {
      console.error(err);
      fetchAvailabilities();
    } finally {
      setSaving(false);
    }
  };

  // Batch update for entire weekend for active user
  const setWeekendStatus = async (
    satDateStr: string,
    sunDateStr: string,
    status: AvailabilityStatus
  ) => {
    if (!myProfile) return;

    const satNote = allAvailabilitiesMap.get(`${myProfile.id}:${satDateStr}`)?.note || '';
    const sunNote = allAvailabilitiesMap.get(`${myProfile.id}:${sunDateStr}`)?.note || '';

    // Optimistic update
    setAvailabilities((prev) => {
      const filtered = prev.filter(
        (a) =>
          !(
            a.profile_id === myProfile.id &&
            (a.date === satDateStr || a.date === sunDateStr)
          )
      );
      return [
        ...filtered,
        { profile_id: myProfile.id, date: satDateStr, status, note: satNote },
        { profile_id: myProfile.id, date: sunDateStr, status, note: sunNote },
      ];
    });

    try {
      setSaving(true);
      const res = await fetch('/api/availabilities/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: myProfile.id,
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
              a.profile_id === myProfile.id &&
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

  // Update profile name or color
  const renameProfile = async (id: number, name: string, color: string) => {
    try {
      const res = await fetch(`/api/profiles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color }),
      });
      if (!res.ok) throw new Error('Profil konnte nicht umbenannt werden');
      const updated: Profile = await res.json();
      setProfiles((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  return {
    profiles,
    myProfile,
    otherProfile,
    myProfileId,
    switchUser,
    availabilities,
    allAvailabilitiesMap,
    loading,
    saving,
    error,
    setStatus,
    setWeekendStatus,
    renameProfile,
    refetch: fetchAvailabilities,
  };
}