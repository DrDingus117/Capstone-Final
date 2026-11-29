import * as Location from 'expo-location';
import { useCallback, useState } from 'react';

export type Coords = { lat: number; lng: number };

type Status = 'idle' | 'asking' | 'ready' | 'denied' | 'error';

// Asks for permission and reads the device's position once, only when the person taps
// the button. The position stays on the device: it is used for distances and the weather
// lookup, and it is never sent to this app's own API.
export function useLocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(async () => {
    setStatus('asking');
    setError(null);
    try {
      const { status: permission } = await Location.requestForegroundPermissionsAsync();
      if (permission !== 'granted') {
        setStatus('denied');
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
      setStatus('ready');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Could not get your location');
    }
  }, []);

  return { coords, status, error, locate };
}

// Straight-line distance in miles between two points (haversine formula)
export function distanceMiles(a: Coords, b: Coords): number {
  const R = 3958.8; // Earth's radius in miles
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
