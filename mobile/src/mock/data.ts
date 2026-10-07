import { Destination, UpcomingTrip } from '../types';

// Cover photos are Unsplash stand-ins for the UI. They are not live Places photos.
export const destinations: Destination[] = [
  {
    id: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    color: '#14B8A6',
    tagline: 'Temples, rice terraces and beaches',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab2?w=800',
  },
  {
    id: 'tyo',
    name: 'Tokyo',
    country: 'Japan',
    color: '#0B1F3A',
    tagline: 'A poetic mix of tradition and modernity',
    imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
  },
  {
    id: 'jtr',
    name: 'Santorini',
    country: 'Greece',
    color: '#1E6BFF',
    tagline: 'Cliffside villages and Aegean light',
    imageUrl: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
  },
  {
    id: 'ktm',
    name: 'Kathmandu',
    country: 'Nepal',
    color: '#3B5B8C',
    tagline: 'Temples, mountains and warm streets',
    imageUrl: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=800',
  },
  {
    id: 'lis',
    name: 'Lisbon',
    country: 'Portugal',
    color: '#FF8A3D',
    tagline: 'Hills, trams and Atlantic light',
    imageUrl: 'https://images.unsplash.com/photo-1585208798174-6cedd86e019a?w=800',
  },
];

export const upcomingTrips: UpcomingTrip[] = [
  {
    id: 't-bali',
    title: 'Bali Adventure',
    destination: 'Bali',
    country: 'Indonesia',
    dates: '12 – 19 Apr 2026',
    budget: 'A$2,800',
    daysToGo: 18,
    travellersLabel: '2 travellers',
    color: '#14B8A6',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab2?w=800',
  },
];

export { COVER, MOCK_IMAGES } from './covers';
