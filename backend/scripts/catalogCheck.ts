import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { generateTrip } from '../src/services/tripPlanner';

const prisma = new PrismaClient();

const preferences = {
  interests: { food: 'must', culture: 'should', nature: 'nice' } as const,
  accommodation: 'comfort',
  food: 'mixed',
  activityLevel: 'moderate',
  travelStyles: ['balanced'],
  transport: 'mixed',
  spending: 'medium',
  notes: '',
};

async function main() {
  const cities = await prisma.city.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { places: true, hotels: true } } },
  });

  let places = 0;
  let hotels = 0;
  const failures: string[] = [];

  for (const city of cities) {
    places += city._count.places;
    hotels += city._count.hotels;
    const originId = city.id === 'syd' ? 'sin' : 'syd';
    try {
      const trip = await generateTrip({
        destinationId: city.id,
        originId,
        startDate: '2027-01-10',
        endDate: '2027-01-15',
        adults: 2,
        children: 0,
        budget: 4000,
        currency: 'AUD',
        preferences: { ...preferences, interests: { ...preferences.interests } },
      });
      const items = trip.days.reduce((n, d) => n + d.items.length, 0);
      console.log(
        `${city.id.padEnd(4)} ${city.name.padEnd(22)} places=${String(city._count.places).padStart(2)} hotels=${city._count.hotels} days=${trip.days.length} items=${items}`,
      );
    } catch (error) {
      failures.push(city.id);
      console.log(`${city.id.padEnd(4)} ${city.name.padEnd(22)} FAILED ${(error as Error).message}`);
    }
  }

  console.log(`\ncities=${cities.length} places=${places} hotels=${hotels} failures=${failures.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
