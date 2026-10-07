import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows } from '../../theme';
import { ITEM_META } from './categoryMeta';
import type { TripMapCanvasProps } from './mapTypes';

export function TripMapCanvas({ stops, hotel, selectedId, onSelect, bottomInset }: TripMapCanvasProps) {
  const mapRef = useRef<MapView>(null);

  const coords = useMemo(() => {
    const points = stops.map((s) => ({ latitude: s.place.lat, longitude: s.place.lng }));
    if (hotel) points.push({ latitude: hotel.lat, longitude: hotel.lng });
    return points;
  }, [stops, hotel]);

  const route = useMemo(
    () => stops.map((s) => ({ latitude: s.place.lat, longitude: s.place.lng })),
    [stops],
  );

  const fit = () => {
    if (coords.length === 0) return;
    mapRef.current?.fitToCoordinates(coords, {
      edgePadding: { top: 60, right: 50, bottom: bottomInset + 40, left: 50 },
      animated: true,
    });
  };

  useEffect(() => {
    const id = setTimeout(fit, 250);
    return () => clearTimeout(id);
    // Refit only when the set of points changes (e.g. switching day).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords]);

  const initialRegion = coords[0]
    ? { ...coords[0], latitudeDelta: 0.08, longitudeDelta: 0.08 }
    : undefined;

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      initialRegion={initialRegion}
      onMapReady={fit}
      showsUserLocation={false}
      toolbarEnabled={false}
    >
      {route.length > 1 ? (
        <Polyline coordinates={route} strokeColor="rgba(2, 132, 199, 0.75)" strokeWidth={3} lineDashPattern={[8, 6]} />
      ) : null}

      {hotel ? (
        <Marker coordinate={{ latitude: hotel.lat, longitude: hotel.lng }} title={hotel.name} anchor={{ x: 0.5, y: 0.5 }}>
          <View style={[styles.pin, styles.hotelPin]}>
            <Ionicons name="bed" size={14} color={colors.textInverse} />
          </View>
        </Marker>
      ) : null}

      {stops.map((stop, idx) => {
        const isSel = selectedId === stop.id;
        return (
          <Marker
            key={`${stop.id}-${isSel ? 'on' : 'off'}`}
            coordinate={{ latitude: stop.place.lat, longitude: stop.place.lng }}
            anchor={{ x: 0.5, y: 0.5 }}
            onPress={() => onSelect(stop.id)}
            zIndex={isSel ? 2 : 1}
          >
            <View
              style={[
                styles.pin,
                isSel ? styles.pinSelected : { backgroundColor: ITEM_META[stop.kind].color },
              ]}
            >
              <Text style={styles.pinText}>{idx + 1}</Text>
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
}

const styles = StyleSheet.create({
  pin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
    ...shadows.card,
  },
  pinSelected: { backgroundColor: colors.navy, width: 36, height: 36, borderRadius: 18 },
  hotelPin: { backgroundColor: colors.danger },
  pinText: { color: colors.textInverse, fontWeight: '700', fontSize: 13 },
});
