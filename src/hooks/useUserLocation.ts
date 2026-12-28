import { useEffect, useState } from 'react';

export interface UserLocationInfo {
  coords: { lat: number; lng: number } | null;
  cityLabel: string | null;
  distanceDeltaMeters: number;
}

function cityFromTimezone(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz || !tz.includes('/')) return null;
    const raw = tz.split('/').pop() || '';
    const cleaned = raw.replace(/_/g, ' ').trim();
    if (!cleaned || cleaned.length < 3) return null;
    return cleaned;
  } catch {
    return null;
  }
}

export function useUserLocation(enabled: boolean): UserLocationInfo {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [cityLabel, setCityLabel] = useState<string | null>(() => cityFromTimezone());

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) return;

    const requestPosition = () => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          const tzCity = cityFromTimezone();
          if (tzCity) setCityLabel(tzCity);
        },
        () => {
          // Silently ignore denied/unavailable permission
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 300_000 },
      );
    };

    if (enabled) {
      requestPosition();
      return;
    }

    if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((status) => {
          if (status.state === 'granted') requestPosition();
        })
        .catch(() => {
          // Ignore browsers without permissions query support
        });
    }
  }, [enabled]);

  // Small deterministic live offset derived from user coordinates when geolocation is active
  const distanceDeltaMeters = coords
    ? Math.round((Math.abs(Math.sin(coords.lat * 10 + coords.lng * 10)) - 0.5) * 400)
    : 0;

  return { coords, cityLabel, distanceDeltaMeters };
}
