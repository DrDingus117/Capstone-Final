import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

// Listens for the device's network-change events (a system event) and shows a banner
// while there is no connection, because the map, weather and API all need one.
export default function OfflineBanner({ color }: { color: string }) {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOnline(state.isConnected !== false && state.isInternetReachable !== false);
    });
    return unsubscribe;
  }, []);

  if (online) return null;
  return (
    <View style={[styles.banner, { backgroundColor: color }]}>
      <Text style={styles.text}>You are offline. The map, weather, and saved data need a connection.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { width: '100%', padding: 10, borderRadius: 8 },
  text: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
