import { Image } from 'expo-image';

const MARK = require('../../assets/images/logo-mark.png');
const FULL = require('../../assets/images/logo-full.png');

// logo-full.png is 824x700.
const FULL_ASPECT = 824 / 700;

/** The pin mark on its own, for small placements (headers, notifications). */
export function LogoMark({ size = 64 }: { size?: number }) {
  return <Image source={MARK} style={{ width: size, height: size }} contentFit="contain" />;
}

/** Pin + "YatraVerse" wordmark + tagline. Designed for light backgrounds. */
export function LogoFull({ width = 220 }: { width?: number }) {
  return (
    <Image source={FULL} style={{ width, height: width / FULL_ASPECT }} contentFit="contain" />
  );
}
