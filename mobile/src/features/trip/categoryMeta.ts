import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import type { BudgetLineCategory, ItineraryItemKind } from '../../types';

type IconName = ComponentProps<typeof Ionicons>['name'];

export const CATEGORY_META: Record<BudgetLineCategory, { icon: IconName; color: string; bg: string; short: string }> = {
  travel: { icon: 'airplane-outline', color: '#0284C7', bg: '#F0F9FF', short: 'Flights' },
  accommodation: { icon: 'bed-outline', color: '#0D9488', bg: '#F0FDFA', short: 'Accommodation' },
  food: { icon: 'restaurant-outline', color: '#EA580C', bg: '#FFF7ED', short: 'Food' },
  activities: { icon: 'ticket-outline', color: '#7C3AED', bg: '#F5F3FF', short: 'Activities' },
  transport: { icon: 'car-outline', color: '#2563EB', bg: '#EFF6FF', short: 'Transport' },
  personal: { icon: 'bag-handle-outline', color: '#DB2777', bg: '#FDF2F8', short: 'Personal' },
};

export const ITEM_META: Record<ItineraryItemKind, { icon: IconName; color: string; bg: string }> = {
  activity: { icon: 'location', color: '#0D9488', bg: '#CCFBF1' },
  meal: { icon: 'restaurant', color: '#EA580C', bg: '#FFEDD5' },
  transport: { icon: 'airplane', color: '#0284C7', bg: '#E0F2FE' },
  rest: { icon: 'bed', color: '#7C3AED', bg: '#F3E8FF' },
};
