import { View, Text, StyleSheet, Pressable, type DimensionValue } from 'react-native';
import { Image } from 'expo-image';
import { colors, radius, spacing, typography } from '../theme';
import { Destination } from '../types';

type Props = {
  item: Destination;
  onPress?: () => void;
  width?: DimensionValue;
  height?: number;
};

export function DestinationCard({ item, onPress, width = 150, height = 190 }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.card, { width, height, backgroundColor: item.color }]}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : null}
      <View style={styles.scrim} />
      <View>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.country}>{item.country}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11,31,58,0.28)',
  },
  name: { ...typography.heading, color: colors.textInverse },
  country: { ...typography.caption, color: colors.textInverse, opacity: 0.9 },
});
