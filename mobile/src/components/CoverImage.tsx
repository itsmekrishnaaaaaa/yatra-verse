import type { ReactNode } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { colors, radius } from '../theme';

type Props = {
  uri?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

export function CoverImage({ uri, color = colors.navy, style, children }: Props) {
  return (
    <View style={[styles.wrap, { backgroundColor: color }, style]}>
      {uri ? <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
      <View style={styles.scrim} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', borderRadius: radius.lg },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11,31,58,0.28)',
  },
});
