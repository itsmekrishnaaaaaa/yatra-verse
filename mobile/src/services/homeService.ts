import { Destination, UpcomingTrip } from '../types';
import { destinations, upcomingTrips } from '../mock/data';

export async function getPopularDestinations(): Promise<Destination[]> {
  return destinations;
}

export async function getUpcomingTrips(): Promise<UpcomingTrip[]> {
  return upcomingTrips;
}
