import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Coords } from '../hooks/use-location';
import FadeIn from './fade-in';

type Theme = { cardBg: string; border: string; text: string; subText: string; link: string };

// Seattle, used until the person shares their location
const DEFAULT_PLACE: Coords = { lat: 47.61, lng: -122.33 };

// WMO weather codes used by Open-Meteo
function describeWeather(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code === 85 || code === 86) return 'Snow showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Mixed conditions';
}

type Weather = { temperature_2m: number; weather_code: number; wind_speed_10m: number };

// Current weather from the free Open-Meteo API (no key needed), so a visitor can check
// conditions before travelling to a center.
export default function WeatherCard({ coords, theme }: { coords: Coords | null; theme: Theme }) {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [error, setError] = useState<string | null>(null);
  const place = coords ?? DEFAULT_PLACE;
  // Rounded to 2 decimals (about 1 km) so the exact position is not shared with the weather service
  const lat = place.lat.toFixed(2);
  const lng = place.lng.toFixed(2);

  useEffect(() => {
    let cancelled = false;
    setWeather(null);
    setError(null);
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      `&current=temperature_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph`;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Weather service responded with ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!cancelled) setWeather(json.current);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load the weather');
      });
    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  return (
    <FadeIn>
      <View style={[styles.box, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>
          Weather {coords ? 'where you are' : 'in Seattle'}
        </Text>
        {!weather && !error && <ActivityIndicator color={theme.link} />}
        {error && <Text style={[styles.line, { color: theme.subText }]}>Weather unavailable ({error})</Text>}
        {weather && (
          <Text style={[styles.line, { color: theme.subText }]}>
            {Math.round(weather.temperature_2m)}°F, {describeWeather(weather.weather_code)}, wind{' '}
            {Math.round(weather.wind_speed_10m)} mph. Worth a look before you travel to a center.
          </Text>
        )}
      </View>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', padding: 14, borderRadius: 10, borderWidth: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: '700' },
  line: { fontSize: 14, lineHeight: 21 },
});
