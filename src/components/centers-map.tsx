// Phone version (iOS / Android): shows the map in a WebView.
// Needs:  npx expo install react-native-webview
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { buildMapHtml, Center } from './map-html';

export default function CentersMap({ centers, user }: { centers: Center[]; user?: { lat: number; lng: number } | null }) {
  const html = useMemo(() => buildMapHtml(centers, user), [centers, user]);

  return (
    <View style={styles.box}>
      <WebView originWhitelist={['*']} source={{ html }} style={styles.web} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', height: 420, borderRadius: 12, overflow: 'hidden' },
  web: { flex: 1 },
});