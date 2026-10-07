import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { BudgetLineCategory } from '../../types';
import { colors } from '../../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export const CATEGORY_META: Record<BudgetLineCategory, { icon: IconName; color: string }> = {
  travel: { icon: 'airplane-outline', color: colors.navy },
  accommodation: { icon: 'bed-outline', color: colors.blue },
  food: { icon: 'restaurant-outline', color: colors.orange },
  activities: { icon: 'sparkles-outline', color: colors.teal },
  transport: { icon: 'train-outline', color: '#7C8CFF' },
  personal: { icon: 'gift-outline', color: '#C9A227' },
};
