import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows } from '../../theme';
import { ITEM_META } from './categoryMeta';
import type { TripMapCanvasProps } from './mapTypes';

const PIN = 30;
const PAD_X = 0.1;
const PAD_TOP = 0.1;

// react-native-maps has no web support, so web projects the real
// coordinates onto a stylised background instead.
export function TripMapCanvas({ stops, hotel, selectedId, onSelect, bottomInset }: TripMapCanvasProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  const project = useMemo(() => {
    const points = stops.map((s) => s.place);
    if (hotel) points.push(hotel);
    if (points.length === 0 || size.height === 0) return null;
    const lats = points.map((p) => p.lat);
    const lngs = points.map((p) => p.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const spanLat = Math.max(maxLat - minLat, 0.005);
    const spanLng = Math.max(Math.max(...lngs) - minLng, 0.005);
    const padBottom = Math.min(0.5, (bottomInset + 40) / size.height);
    return (lat: number, lng: number) => {
      const x = PAD_X + ((lng - minLng) / spanLng) * (1 - PAD_X * 2);
      const y = PAD_TOP + ((maxLat - lat) / spanLat) * (1 - PAD_TOP - padBottom);
      return { left: x * size.width - PIN / 2, top: y * size.height - PIN / 2 };
    };
  }, [stops, hotel, size, bottomInset]);

  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
    >
      <View style={styles.mapBg}>
        <View style={styles.waterway} />
        <View style={styles.roadMain} />
        <View style={styles.roadCross} />
      </View>
      {project ? (
        <>
          {hotel ? (
            <View style={[styles.pin, styles.hotelPin, project(hotel.lat, hotel.lng)]}>
              <Ionicons name="bed" size={14} color={colors.textInverse} />
            </View>
          ) : null}
          {stops.map((stop, idx) => {
            const isSel = selectedId === stop.id;
            return (
              <Pressable
                key={stop.id}
                style={[
                  styles.pin,
                  project(stop.place.lat, stop.place.lng),
                  isSel ? styles.pinSelected : { backgroundColor: ITEM_META[stop.kind].color },
                ]}
                onPress={() => onSelect(stop.id)}
              >
                <Text style={styles.pinText}>{idx + 1}</Text>
              </Pressable>
            );
          })}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  mapBg: { ...StyleSheet.absoluteFill, backgroundColor: '#E1E9F4', overflow: 'hidden' },
  waterway: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: '12%',
    width: 60,
    backgroundColor: '#C5DCF4',
    transform: [{ rotate: '15deg' }],
  },
  roadMain: {
    position: 'absolute',
    top: '46%',
    left: 0,
    right: 0,
    height: 12,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '-6deg' }],
  },
  roadCross: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '42%',
    width: 10,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '12deg' }],
  },
  pin: {
    position: 'absolute',
    width: PIN,
    height: PIN,
    borderRadius: PIN / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
    ...shadows.card,
  },
  pinSelected: { backgroundColor: colors.navy, transform: [{ scale: 1.2 }], zIndex: 2 },
  hotelPin: { backgroundColor: colors.danger },
  pinText: { color: colors.textInverse, fontWeight: '700', fontSize: 13 },
});
