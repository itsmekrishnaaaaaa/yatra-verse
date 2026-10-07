import type { Destination } from '../types';
import { destinations } from '../mock/data';

export async function getPopularDestinations(): Promise<Destination[]> {
  return destinations;
}
