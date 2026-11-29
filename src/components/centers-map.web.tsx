// Web version: shows the same map in an <iframe>.
import React, { useMemo } from 'react';
import { View } from 'react-native';

import { buildMapHtml, Center } from './map-html';

export default function CentersMap({ centers, user }: { centers: Center[]; user?: { lat: number; lng: number } | null }) {
  const html = useMemo(() => buildMapHtml(centers, user), [centers, user]);

  return (
    <View style={{ width: '100%', height: 480, borderRadius: 12, overflow: 'hidden' }}>
      {React.createElement('iframe', {
        srcDoc: html,
        title: 'Map of autism centers',
        style: { width: '100%', height: '100%', border: 0 },
      })}
    </View>
  );
}