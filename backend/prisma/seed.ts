import { PrismaClient } from '@prisma/client';
import { CATALOGUE } from './data/catalog';

const prisma = new PrismaClient();

async function main() {
  console.log(`Seeding ${CATALOGUE.length} cities…`);

  for (const city of CATALOGUE) {
    await prisma.city.upsert({
      where: { id: city.id },
      create: {
        id: city.id,
        name: city.name,
        country: city.country,
        countryCode: city.countryCode,
        region: city.region,
        lat: city.lat,
        lng: city.lng,
        timezone: city.timezone,
        airportName: city.airportName,
        costIndex: city.costIndex,
        coverColor: city.coverColor,
        featured: city.featured ?? false,
        isPlaceholder: false,
        source: 'seed',
      },
      update: {
        name: city.name,
        country: city.country,
        countryCode: city.countryCode,
        region: city.region,
        lat: city.lat,
        lng: city.lng,
        timezone: city.timezone,
        airportName: city.airportName,
        costIndex: city.costIndex,
        coverColor: city.coverColor,
        featured: city.featured ?? false,
      },
    });

    for (const place of city.places) {
      await prisma.place.upsert({
        where: { id: place.id },
        create: {
          id: place.id,
          cityId: city.id,
          name: place.name,
          category: place.category,
          area: place.area,
          lat: place.lat,
          lng: place.lng,
          visitMinutes: place.visitMinutes,
          openHour: place.openHour,
          closeHour: place.closeHour,
          priceTier: place.priceTier,
          rating: place.rating,
          interests: place.interests,
          isPlaceholder: true,
          source: 'seed',
        },
        update: {
          name: place.name,
          category: place.category,
          area: place.area,
          lat: place.lat,
          lng: place.lng,
          visitMinutes: place.visitMinutes,
          openHour: place.openHour,
          closeHour: place.closeHour,
          priceTier: place.priceTier,
          rating: place.rating,
          interests: place.interests,
          isPlaceholder: true,
        },
      });
    }

    for (const hotel of city.hotels) {
      await prisma.hotel.upsert({
        where: { id: hotel.id },
        create: {
          id: hotel.id,
          cityId: city.id,
          name: hotel.name,
          area: hotel.area,
          lat: hotel.lat,
          lng: hotel.lng,
          nightlyRate: hotel.nightlyRate,
          currency: 'AUD',
          starRating: hotel.starRating,
          rating: hotel.rating,
          reviewCount: hotel.reviewCount,
          distanceToCentreKm: hotel.distanceToCentreKm,
          amenities: hotel.amenities,
          isPlaceholder: true,
          source: 'seed',
        },
        update: {
          name: hotel.name,
          area: hotel.area,
          lat: hotel.lat,
          lng: hotel.lng,
          nightlyRate: hotel.nightlyRate,
          starRating: hotel.starRating,
          rating: hotel.rating,
          reviewCount: hotel.reviewCount,
          distanceToCentreKm: hotel.distanceToCentreKm,
          amenities: hotel.amenities,
          isPlaceholder: true,
        },
      });
    }
  }

  const counts = await Promise.all([
    prisma.city.count(),
    prisma.place.count(),
    prisma.hotel.count(),
  ]);
  console.log(`Done. cities=${counts[0]} places=${counts[1]} hotels=${counts[2]}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
