import { type Option } from '../types';

export const interestOptions: Option[] = [
  { id: 'food', label: 'Food' },
  { id: 'culture', label: 'Culture' },
  { id: 'nature', label: 'Nature' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'history', label: 'History' },
  { id: 'photography', label: 'Photography' },
  { id: 'anime', label: 'Anime' },
  { id: 'family', label: 'Family' },
  { id: 'beaches', label: 'Beaches' },
  { id: 'museums', label: 'Museums' },
];

export const accommodationOptions: Option[] = [
  { id: 'budget', label: 'Budget' },
  { id: 'economy', label: 'Economy' },
  { id: 'comfort', label: 'Comfort' },
  { id: 'midrange', label: 'Mid-range' },
  { id: 'luxury', label: 'Luxury' },
];

export const foodOptions: Option[] = [
  { id: 'budget', label: 'Budget' },
  { id: 'local', label: 'Local' },
  { id: 'restaurants', label: 'Restaurants' },
  { id: 'fine', label: 'Fine dining' },
  { id: 'mixed', label: 'Mixed' },
];

export const activityOptions: Option[] = [
  { id: 'low', label: 'Low' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'high', label: 'High' },
];

export const travelStyleOptions: Option[] = [
  { id: 'relaxed', label: 'Relaxed' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'packed', label: 'Packed' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'cultural', label: 'Cultural' },
  { id: 'food', label: 'Food' },
  { id: 'nature', label: 'Nature' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'family', label: 'Family' },
  { id: 'romantic', label: 'Romantic' },
];

export const transportOptions: Option[] = [
  { id: 'walking', label: 'Walking' },
  { id: 'public', label: 'Public transport' },
  { id: 'taxi', label: 'Taxi / rideshare' },
  { id: 'car', label: 'Rental car' },
  { id: 'mixed', label: 'Mixed' },
];

export const spendingOptions: Option[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

/** Human label for an option id, e.g. 'midrange' -> 'Mid-range'. */
export function labelFor(options: Option[], id: string): string {
  return options.find((o) => o.id === id)?.label ?? id;
}

export const accommodationLabel = (id: string) => labelFor(accommodationOptions, id);
export const foodLabel = (id: string) => labelFor(foodOptions, id);
export const transportLabel = (id: string) => labelFor(transportOptions, id);
export const spendingLabel = (id: string) => labelFor(spendingOptions, id);
export const interestLabel = (id: string) => labelFor(interestOptions, id);
