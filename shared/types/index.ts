// Barrel for the shared domain types. Both the mobile app and the API import
// from here, so a shape only ever has one definition.

export * from './region';
export * from './trip';
export * from './city';

// Types used by the app's own UI (discovery cards, autocomplete results) and
// not by the planning engines.

export type Destination = {
  id: string;
  name: string;
  country: string;
  color: string; // fallback tint until real photos come from an API
  imageKey?: string; // key into the local imagery catalogue
  imageUrl?: string; // mock cover photo during UI development
  tagline?: string;
};

export type DestinationAttraction = {
  id: string;
  name: string;
  area: string;
  rating: number;
  category: string;
  imageUrl?: string;
};

export type UpcomingTrip = {
  id: string;
  title?: string;
  destination: string;
  country: string;
  dates: string;
  budget: string;
  daysToGo: number;
  endDate?: string; // ISO date
  travellersLabel?: string;
  imageUrl?: string;
  color?: string;
};

/** A place returned by destination search (city-level). */
export type Place = {
  id: string;
  name: string;
  country: string;
  // Coordinates come from the Places API in production; the region used for
  // cost estimates is derived from the country.
  lat: number;
  lng: number;
};

export type Option = { id: string; label: string };
