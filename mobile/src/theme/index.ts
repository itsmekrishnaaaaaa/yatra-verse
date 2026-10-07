export const colors = {
  navy: '#0F1E36',
  darkBlue: '#183B56',
  blue: '#0F1E36', // Primary button background matching showcase
  accentBlue: '#1E6BFF',
  teal: '#00A389',
  orange: '#FF7A59',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  cardBorder: '#EEF2F6',
  textPrimary: '#0F1E36',
  textSecondary: '#64748B',
  textInverse: '#FFFFFF',
  danger: '#EF4444',
  chipActive: '#0F1E36',
  chipInactive: '#F1F5F9',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };

export const radius = { sm: 8, md: 12, lg: 20, xl: 28, pill: 999 };

export const typography = {
  title: { fontSize: 26, fontWeight: '700' as const, color: colors.navy },
  heading: { fontSize: 18, fontWeight: '600' as const, color: colors.navy },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.textPrimary },
  caption: { fontSize: 13, fontWeight: '400' as const, color: colors.textSecondary },
};

export const shadows = {
  card: {
    shadowColor: '#0F1E36',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  glow: {
    shadowColor: '#00A389',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
};
