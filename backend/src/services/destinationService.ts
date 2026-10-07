import { prisma } from '../config/prisma';
import { HttpError } from '../middleware/errorHandler';
import type { Accommodation, CityContent, Destination, Poi, PoiCategory, Place } from '../../../shared/types';

const POI_CATEGORIES: PoiCategory[] = [
  'attraction',
  'museum',
  'nature',
  'view',
  'shopping',
  'nightlife',
  'beach',
  'temple',
  'market',
  'restaurant',
];

function asPoiCategory(value: string): PoiCategory {
  return (POI_CATEGORIES as string[]).includes(value) ? (value as PoiCategory) : 'attraction';
}

function asPriceTier(value: number): Poi['priceTier'] {
  if (value <= 0) return 0;
  if (value === 1) return 1;
  if (value === 2) return 2;
  return 3;
}

export async function listPopularDestinations(): Promise<Destination[]> {
  const cities = await prisma.city.findMany({
    where: { featured: true },
    orderBy: { name: 'asc' },
  });

  return cities.map((city) => ({
    id: city.id,
    name: city.name,
    country: city.country,
    color: city.coverColor,
    imageKey: city.imageKey ?? undefined,
  }));
}

export async function searchCities(query: string): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const cities = await prisma.city.findMany({
    where: {
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { country: { contains: q, mode: 'insensitive' } },
      ],
    },
    orderBy: [{ featured: 'desc' }, { name: 'asc' }],
    take: 8,
  });

  return cities.map((city) => ({
    id: city.id,
    name: city.name,
    country: city.country,
    lat: city.lat,
    lng: city.lng,
  }));
}

export async function getCityContent(id: string): Promise<CityContent> {
  const city = await prisma.city.findUnique({
    where: { id },
    include: { places: true, hotels: true },
  });

  if (!city) {
    throw new HttpError(404, `City "${id}" was not found`, 'CITY_NOT_FOUND');
  }

  const pois: Poi[] = city.places.map((place) => ({
    id: place.id,
    name: place.name,
    category: asPoiCategory(place.category),
    area: place.area,
    lat: place.lat,
    lng: place.lng,
    visitMinutes: place.visitMinutes,
    openHour: place.openHour,
    closeHour: place.closeHour,
    interests: place.interests,
    priceTier: asPriceTier(place.priceTier),
    rating: place.rating ?? 0,
  }));

  const hotels: Accommodation[] = labelHotels(
    city.hotels.map((hotel) => ({
      id: hotel.id,
      name: hotel.name,
      area: hotel.area,
      nightlyRate: hotel.nightlyRate,
      rating: hotel.rating ?? 0,
      reviewCount: hotel.reviewCount ?? 0,
      starRating: hotel.starRating ?? 0,
      distanceToCentreKm: hotel.distanceToCentreKm ?? 0,
      lat: hotel.lat,
      lng: hotel.lng,
      amenities: hotel.amenities,
      labels: [],
    })),
  );

  return {
    id: city.id,
    name: city.name,
    country: city.country,
    region: city.region as CityContent['region'],
    airportName: city.airportName ?? undefined,
    centre: { lat: city.lat, lng: city.lng },
    pois,
    hotels,
    coverColor: city.coverColor,
    imageKey: city.imageKey ?? undefined,
    placeholder: city.isPlaceholder || city.places.some((p) => p.isPlaceholder) || city.hotels.some((h) => h.isPlaceholder),
  };
}

function labelHotels(hotels: Accommodation[]): Accommodation[] {
  if (hotels.length === 0) return hotels;

  const lowestRate = Math.min(...hotels.map((h) => h.nightlyRate));
  const highestRating = Math.max(...hotels.map((h) => h.rating));
  const closest = Math.min(...hotels.map((h) => h.distanceToCentreKm));

  return hotels.map((hotel) => {
    const labels: Accommodation['labels'] = [];
    if (hotel.nightlyRate === lowestRate) labels.push('Lowest estimated price');
    if (hotel.rating === highestRating && hotel.rating > 0) labels.push('Highest rated match');
    if (hotel.distanceToCentreKm === closest) labels.push('Closest to itinerary');
    return { ...hotel, labels };
  });
}
