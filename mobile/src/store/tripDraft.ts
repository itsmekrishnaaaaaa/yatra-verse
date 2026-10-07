import { create } from 'zustand';
import { InterestLevel, Place } from '../types';

type DraftData = {
  destination: Place | null;
  origin: Place | null;
  startDate: Date | null;
  endDate: Date | null;
  adults: number;
  children: number;
  budget: string;
  currency: string;
  // preferences
  interests: Record<string, InterestLevel>;
  accommodation: string;
  food: string;
  activityLevel: string;
  travelStyles: string[];
  transport: string;
  spending: string;
  notes: string;
};

type DraftStore = DraftData & {
  update: (patch: Partial<DraftData>) => void;
  reset: () => void;
};

const defaultDestination: Place = {
  id: 'tokyo',
  name: 'Tokyo',
  country: 'Japan',
  lat: 35.6762,
  lng: 139.6503,
};

const defaultOrigin: Place = {
  id: 'sydney',
  name: 'Sydney',
  country: 'Australia',
  lat: -33.8688,
  lng: 151.2093,
};

function daysFromToday(days: number): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

const initial = (): DraftData => ({
  destination: defaultDestination,
  origin: defaultOrigin,
  startDate: daysFromToday(30),
  endDate: daysFromToday(36),
  adults: 2,
  children: 0,
  budget: '3500',
  currency: 'AUD',
  interests: {
    food: 'must',
    nature: 'nice',
    culture: 'must',
    activities: 'nice',
    shopping: 'nice',
  },
  accommodation: 'comfort',
  food: 'mixed',
  activityLevel: 'moderate',
  travelStyles: ['balanced'],
  transport: 'mixed',
  spending: 'medium',
  notes: '',
});

export const useTripDraft = create<DraftStore>((set) => ({
  ...initial(),
  update: (patch) => set(patch),
  reset: () => set(initial()),
}));
