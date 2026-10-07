// Domain model for a generated trip.
// Shared by the engines, the service layer and the UI.
// Nothing here talks to a network or a database - it is pure data shape.

export type InterestLevel = 'nice' | 'should' | 'must' | 'avoid';

export type Travellers = {
  adults: number;
  children: number;
};

export type PreferenceSnapshot = {
  interests: Record<string, InterestLevel>;
  accommodation: string;
  food: string;
  activityLevel: string;
  travelStyles: string[];
  transport: string;
  spending: string;
  notes: string;
};

export type PoiCategory =
  | 'attraction'
  | 'museum'
  | 'nature'
  | 'view'
  | 'shopping'
  | 'nightlife'
  | 'beach'
  | 'temple'
  | 'market'
  | 'restaurant';

// A point of interest. In production every field here would come from the
// Places API (name, coords, rating, opening hours). In the mock phase they
// are authored, but they always flow through this same shape.
export type Poi = {
  id: string;
  name: string;
  category: PoiCategory;
  area: string;
  lat: number;
  lng: number;
  visitMinutes: number;
  openHour: number;
  closeHour: number;
  interests: string[];
  // 0 = free, 1 = cheap, 2 = moderate, 3 = expensive.
  priceTier: 0 | 1 | 2 | 3;
  rating: number;
};

export type AccommodationLabel =
  | 'Best budget fit'
  | 'Lowest estimated price'
  | 'Closest to itinerary'
  | 'Highest rated match';

export type Accommodation = {
  id: string;
  name: string;
  area: string;
  nightlyRate: number;
  rating: number;
  reviewCount: number;
  starRating: number;
  distanceToCentreKm: number;
  lat: number;
  lng: number;
  amenities: string[];
  // Taken from the mock while we have no partner API, and derived from
  // factual fields once we do. Never a hand-written claim.
  labels: AccommodationLabel[];
};

export type ItineraryItemKind = 'activity' | 'meal' | 'transport' | 'rest';

export type ItineraryItem = {
  id: string;
  kind: ItineraryItemKind;
  title: string;
  subtitle?: string;
  startTime: string; // "09:30"
  endTime: string; // "11:00"
  area: string;
  place?: {
    name: string;
    lat: number;
    lng: number;
  };
  estimatedCost: number; // per trip, in the trip currency
  locked?: boolean;
};

export type ItineraryDay = {
  id: string;
  index: number; // 1-based
  date: string; // ISO date
  area: string;
  summary: string;
  items: ItineraryItem[];
};

export type BudgetLineCategory =
  | 'travel'
  | 'accommodation'
  | 'food'
  | 'activities'
  | 'transport'
  | 'personal';

export type BudgetLine = {
  category: BudgetLineCategory;
  label: string;
  amount: number;
  share: number; // 0..1 of the total budget
  trimmed: boolean; // true when the line was reduced to fit the budget
};

export type BudgetOptionId =
  | 'cheaper-accommodation'
  | 'reduce-activities'
  | 'reduce-dining'
  | 'more-public-transport'
  | 'trim-personal'
  | 'increase-budget';

export type BudgetOption = {
  id: BudgetOptionId;
  label: string;
  detail: string;
  savings: number;
};

export type BudgetPlan = {
  currency: string;
  total: number;
  estimated: number;
  remaining: number; // negative when over budget
  overBy: number; // 0 when within budget
  lines: BudgetLine[];
  options: BudgetOption[];
  appliedOptions: BudgetOptionId[];
};

export type TripStatus = 'planned' | 'saved';

export type Trip = {
  id: string;
  destinationId: string;
  destinationName: string;
  destinationCountry: string;
  originName: string;
  startDate: string; // ISO date
  endDate: string; // ISO date
  travellers: Travellers;
  preferences: PreferenceSnapshot;
  createdAt: string; // ISO datetime
  status: TripStatus;
  accommodation: Accommodation | null;
  accommodationOptions: Accommodation[];
  days: ItineraryDay[];
  budget: BudgetPlan;
  coverColor: string;
};

// The request the planner receives. Built from the create-trip draft.
export type TripRequest = {
  destination: { id: string; name: string; country: string };
  origin: { id: string; name: string; country: string };
  startDate: Date;
  endDate: Date;
  travellers: Travellers;
  budget: number;
  currency: string;
  preferences: PreferenceSnapshot;
};

export type { Region } from './region';
