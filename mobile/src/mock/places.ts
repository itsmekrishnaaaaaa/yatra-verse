import { Place } from '../types';

// Stand-in for the Places Autocomplete API. Coordinates are real city centres
// so distance-based estimates and the map behave sensibly during UI work.
export const places: Place[] = [
  { id: 'syd', name: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093 },
  { id: 'mel', name: 'Melbourne', country: 'Australia', lat: -37.8136, lng: 144.9631 },
  { id: 'bne', name: 'Brisbane', country: 'Australia', lat: -27.4698, lng: 153.0251 },
  { id: 'per', name: 'Perth', country: 'Australia', lat: -31.9523, lng: 115.8613 },
  { id: 'tyo', name: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503 },
  { id: 'kyo', name: 'Kyoto', country: 'Japan', lat: 35.0116, lng: 135.7681 },
  { id: 'osa', name: 'Osaka', country: 'Japan', lat: 34.6937, lng: 135.5023 },
  { id: 'ktm', name: 'Kathmandu', country: 'Nepal', lat: 27.7172, lng: 85.324 },
  { id: 'pkr', name: 'Pokhara', country: 'Nepal', lat: 28.2096, lng: 83.9856 },
  { id: 'dps', name: 'Bali (Denpasar)', country: 'Indonesia', lat: -8.65, lng: 115.2167 },
  { id: 'jtr', name: 'Santorini', country: 'Greece', lat: 36.3932, lng: 25.4615 },
  { id: 'lis', name: 'Lisbon', country: 'Portugal', lat: 38.7223, lng: -9.1393 },
  { id: 'par', name: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
  { id: 'lon', name: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278 },
  { id: 'sin', name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { id: 'bkk', name: 'Bangkok', country: 'Thailand', lat: 13.7563, lng: 100.5018 },
  { id: 'zqn', name: 'Queenstown', country: 'New Zealand', lat: -45.0312, lng: 168.6626 },
  { id: 'del', name: 'New Delhi', country: 'India', lat: 28.6139, lng: 77.209 },
  { id: 'rom', name: 'Rome', country: 'Italy', lat: 41.9028, lng: 12.4964 },
  { id: 'nyc', name: 'New York', country: 'United States', lat: 40.7128, lng: -74.006 },
];
