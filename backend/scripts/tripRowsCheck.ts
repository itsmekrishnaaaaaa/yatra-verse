import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const id = process.argv[2];
  if (!id) throw new Error('Usage: tsx scripts/tripRowsCheck.ts <tripId>');

  const [trips, preferences, days, items, allocations] = await Promise.all([
    prisma.trip.count({ where: { id } }),
    prisma.tripPreference.count({ where: { tripId: id } }),
    prisma.itineraryDay.count({ where: { tripId: id } }),
    prisma.itineraryItem.count({ where: { day: { tripId: id } } }),
    prisma.budgetAllocation.count({ where: { tripId: id } }),
  ]);
  console.log({ trips, preferences, days, items, allocations });

  await prisma.trip.delete({ where: { id } });
  const orphans = await prisma.itineraryItem.count({ where: { day: { tripId: id } } });
  console.log('items left after delete (expect 0):', orphans);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
