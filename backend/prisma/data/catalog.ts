/**
 * Local destination catalogue used while live Places / hotel APIs are not wired.
 *
 * Rules:
 * - City names, countries and centre coordinates are public geographic facts.
 * - Landmark names and coordinates are well-known public locations.
 * - Opening hours, ratings, visit times, hotel names and nightly rates are
 *   ESTIMATES / placeholders. Rows are stored with isPlaceholder = true so the
 *   UI can label them. They are replaced by partner APIs in later phases.
 */

export type SeedPlace = {
  id: string;
  name: string;
  category: string;
  area: string;
  lat: number;
  lng: number;
  visitMinutes: number;
  openHour: number;
  closeHour: number;
  priceTier: number;
  rating?: number;
  interests: string[];
};

export type SeedHotel = {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  nightlyRate: number;
  starRating: number;
  rating: number;
  reviewCount: number;
  distanceToCentreKm: number;
  amenities: string[];
};

export type SeedCity = {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  region: string;
  lat: number;
  lng: number;
  timezone?: string;
  airportName?: string;
  costIndex: number;
  coverColor: string;
  featured?: boolean;
  places: SeedPlace[];
  hotels: SeedHotel[];
};

function poi(
  partial: SeedPlace,
): SeedPlace {
  return partial;
}

function hotel(partial: SeedHotel): SeedHotel {
  return partial;
}

export const CATALOGUE: SeedCity[] = [
  {
    id: 'tyo',
    name: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    region: 'east-asia',
    lat: 35.6762,
    lng: 139.6503,
    timezone: 'Asia/Tokyo',
    airportName: 'Haneda / Narita',
    costIndex: 1.05,
    coverColor: '#0B1F3A',
    featured: true,
    places: [
      poi({ id: 'tyo-sensoji', name: 'Senso-ji', category: 'temple', area: 'Asakusa', lat: 35.7148, lng: 139.7967, visitMinutes: 75, openHour: 6, closeHour: 17, priceTier: 0, rating: 4.6, interests: ['culture', 'history', 'photography', 'temples'] }),
      poi({ id: 'tyo-meiji', name: 'Meiji Jingu', category: 'temple', area: 'Shibuya', lat: 35.6764, lng: 139.6993, visitMinutes: 90, openHour: 5, closeHour: 18, priceTier: 0, rating: 4.7, interests: ['culture', 'nature', 'history', 'photography'] }),
      poi({ id: 'tyo-shibuya', name: 'Shibuya Crossing', category: 'attraction', area: 'Shibuya', lat: 35.6595, lng: 139.7004, visitMinutes: 45, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.5, interests: ['photography', 'shopping', 'nightlife'] }),
      poi({ id: 'tyo-harajuku', name: 'Takeshita Street', category: 'shopping', area: 'Harajuku', lat: 35.6702, lng: 139.7027, visitMinutes: 90, openHour: 10, closeHour: 20, priceTier: 2, rating: 4.3, interests: ['shopping', 'photography', 'anime'] }),
      poi({ id: 'tyo-akihabara', name: 'Akihabara Electric Town', category: 'shopping', area: 'Akihabara', lat: 35.7023, lng: 139.7745, visitMinutes: 120, openHour: 10, closeHour: 21, priceTier: 2, rating: 4.4, interests: ['anime', 'shopping', 'photography'] }),
      poi({ id: 'tyo-skytree', name: 'Tokyo Skytree', category: 'view', area: 'Sumida', lat: 35.7101, lng: 139.8107, visitMinutes: 90, openHour: 10, closeHour: 21, priceTier: 3, rating: 4.5, interests: ['photography', 'views'] }),
      poi({ id: 'tyo-ueno', name: 'Ueno Park', category: 'nature', area: 'Ueno', lat: 35.7148, lng: 139.7731, visitMinutes: 100, openHour: 5, closeHour: 23, priceTier: 0, rating: 4.5, interests: ['nature', 'family', 'museums', 'culture'] }),
      poi({ id: 'tyo-tsukiji', name: 'Tsukiji Outer Market', category: 'market', area: 'Tsukiji', lat: 35.6654, lng: 139.7707, visitMinutes: 90, openHour: 5, closeHour: 14, priceTier: 1, rating: 4.4, interests: ['food', 'culture', 'photography'] }),
      poi({ id: 'tyo-teamlab', name: 'teamLab Planets', category: 'museum', area: 'Toyosu', lat: 35.649, lng: 139.7898, visitMinutes: 120, openHour: 10, closeHour: 20, priceTier: 3, rating: 4.6, interests: ['photography', 'culture', 'family'] }),
      poi({ id: 'tyo-shinjuku-gyoen', name: 'Shinjuku Gyoen', category: 'nature', area: 'Shinjuku', lat: 35.6852, lng: 139.71, visitMinutes: 90, openHour: 9, closeHour: 16.5, priceTier: 1, rating: 4.6, interests: ['nature', 'photography', 'relaxed'] }),
      poi({ id: 'tyo-ramen-shibuya', name: 'Sample ramen bar — Shibuya', category: 'restaurant', area: 'Shibuya', lat: 35.658, lng: 139.7016, visitMinutes: 45, openHour: 11, closeHour: 23, priceTier: 1, rating: 4.4, interests: ['food'] }),
      poi({ id: 'tyo-sushi-tsukiji', name: 'Sample sushi counter — Tsukiji', category: 'restaurant', area: 'Tsukiji', lat: 35.665, lng: 139.7704, visitMinutes: 60, openHour: 7, closeHour: 14, priceTier: 2, rating: 4.5, interests: ['food'] }),
      poi({ id: 'tyo-izakaya-shinjuku', name: 'Sample izakaya — Shinjuku', category: 'restaurant', area: 'Shinjuku', lat: 35.6938, lng: 139.7034, visitMinutes: 75, openHour: 17, closeHour: 24, priceTier: 2, rating: 4.3, interests: ['food', 'nightlife'] }),
    ],
    hotels: [
      hotel({ id: 'tyo-h-budget', name: 'Yatra Stay Asakusa (estimate)', area: 'Asakusa', lat: 35.711, lng: 139.794, nightlyRate: 95, starRating: 2, rating: 4.1, reviewCount: 840, distanceToCentreKm: 5.2, amenities: ['wifi', 'aircon'] }),
      hotel({ id: 'tyo-h-comfort', name: 'Yatra Comfort Shibuya (estimate)', area: 'Shibuya', lat: 35.6588, lng: 139.7015, nightlyRate: 210, starRating: 3, rating: 4.4, reviewCount: 1620, distanceToCentreKm: 1.1, amenities: ['wifi', 'breakfast', 'aircon'] }),
      hotel({ id: 'tyo-h-mid', name: 'Yatra Midtown Shinjuku (estimate)', area: 'Shinjuku', lat: 35.6897, lng: 139.7006, nightlyRate: 280, starRating: 4, rating: 4.6, reviewCount: 2104, distanceToCentreKm: 0.8, amenities: ['wifi', 'gym', 'breakfast'] }),
    ],
  },
  {
    id: 'ktm',
    name: 'Kathmandu',
    country: 'Nepal',
    countryCode: 'NP',
    region: 'south-asia',
    lat: 27.7172,
    lng: 85.324,
    timezone: 'Asia/Kathmandu',
    airportName: 'Tribhuvan International',
    costIndex: 0.45,
    coverColor: '#1E6BFF',
    featured: true,
    places: [
      poi({ id: 'ktm-durbar', name: 'Kathmandu Durbar Square', category: 'attraction', area: 'Thamel', lat: 27.7042, lng: 85.3074, visitMinutes: 120, openHour: 9, closeHour: 17, priceTier: 1, rating: 4.5, interests: ['culture', 'history', 'photography'] }),
      poi({ id: 'ktm-boudha', name: 'Boudhanath Stupa', category: 'temple', area: 'Boudha', lat: 27.7215, lng: 85.362, visitMinutes: 90, openHour: 6, closeHour: 18, priceTier: 1, rating: 4.7, interests: ['culture', 'history', 'photography'] }),
      poi({ id: 'ktm-swayambhu', name: 'Swayambhunath', category: 'temple', area: 'Swayambhu', lat: 27.7149, lng: 85.2906, visitMinutes: 90, openHour: 6, closeHour: 18, priceTier: 1, rating: 4.6, interests: ['culture', 'views', 'photography'] }),
      poi({ id: 'ktm-pashupatinath', name: 'Pashupatinath Temple', category: 'temple', area: 'Pashupatinath', lat: 27.7106, lng: 85.3486, visitMinutes: 75, openHour: 4, closeHour: 19, priceTier: 1, rating: 4.6, interests: ['culture', 'history'] }),
      poi({ id: 'ktm-garden', name: 'Garden of Dreams', category: 'nature', area: 'Thamel', lat: 27.714, lng: 85.315, visitMinutes: 60, openHour: 9, closeHour: 18, priceTier: 1, rating: 4.4, interests: ['nature', 'relaxed', 'photography'] }),
      poi({ id: 'ktm-thamel', name: 'Thamel streets', category: 'shopping', area: 'Thamel', lat: 27.7152, lng: 85.3123, visitMinutes: 90, openHour: 9, closeHour: 22, priceTier: 1, rating: 4.3, interests: ['shopping', 'food', 'nightlife'] }),
      poi({ id: 'ktm-momos', name: 'Sample momo kitchen — Thamel', category: 'restaurant', area: 'Thamel', lat: 27.7156, lng: 85.3128, visitMinutes: 45, openHour: 11, closeHour: 22, priceTier: 1, rating: 4.4, interests: ['food'] }),
      poi({ id: 'ktm-newari', name: 'Sample Newari kitchen — Durbar', category: 'restaurant', area: 'Thamel', lat: 27.705, lng: 85.308, visitMinutes: 60, openHour: 12, closeHour: 21, priceTier: 1, rating: 4.5, interests: ['food', 'culture'] }),
    ],
    hotels: [
      hotel({ id: 'ktm-h-budget', name: 'Yatra Lodge Thamel (estimate)', area: 'Thamel', lat: 27.7154, lng: 85.312, nightlyRate: 45, starRating: 2, rating: 4.2, reviewCount: 510, distanceToCentreKm: 0.4, amenities: ['wifi', 'rooftop'] }),
      hotel({ id: 'ktm-h-comfort', name: 'Yatra Garden Kathmandu (estimate)', area: 'Thamel', lat: 27.7138, lng: 85.316, nightlyRate: 95, starRating: 3, rating: 4.5, reviewCount: 880, distanceToCentreKm: 0.7, amenities: ['wifi', 'breakfast', 'garden'] }),
      hotel({ id: 'ktm-h-mid', name: 'Yatra View Boudha (estimate)', area: 'Boudha', lat: 27.721, lng: 85.361, nightlyRate: 140, starRating: 4, rating: 4.6, reviewCount: 430, distanceToCentreKm: 4.1, amenities: ['wifi', 'breakfast', 'spa'] }),
    ],
  },
  {
    id: 'dps',
    name: 'Bali (Denpasar)',
    country: 'Indonesia',
    countryCode: 'ID',
    region: 'southeast-asia',
    lat: -8.65,
    lng: 115.2167,
    timezone: 'Asia/Makassar',
    airportName: 'Ngurah Rai',
    costIndex: 0.55,
    coverColor: '#14B8A6',
    featured: true,
    places: [
      poi({ id: 'dps-uluwatu', name: 'Uluwatu Temple', category: 'temple', area: 'Uluwatu', lat: -8.8291, lng: 115.0849, visitMinutes: 90, openHour: 7, closeHour: 19, priceTier: 1, rating: 4.6, interests: ['culture', 'beaches', 'photography', 'views'] }),
      poi({ id: 'dps-tegallalang', name: 'Tegallalang Rice Terrace', category: 'nature', area: 'Ubud', lat: -8.4312, lng: 115.2794, visitMinutes: 75, openHour: 6, closeHour: 18, priceTier: 1, rating: 4.5, interests: ['nature', 'photography'] }),
      poi({ id: 'dps-ubud-palace', name: 'Ubud Palace', category: 'attraction', area: 'Ubud', lat: -8.5069, lng: 115.2625, visitMinutes: 60, openHour: 8, closeHour: 18, priceTier: 0, rating: 4.3, interests: ['culture', 'history'] }),
      poi({ id: 'dps-seminyak', name: 'Seminyak Beach', category: 'beach', area: 'Seminyak', lat: -8.6837, lng: 115.1554, visitMinutes: 120, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.4, interests: ['beaches', 'nightlife', 'relaxed'] }),
      poi({ id: 'dps-tanah-lot', name: 'Tanah Lot', category: 'temple', area: 'Tabanan', lat: -8.6212, lng: 115.0868, visitMinutes: 75, openHour: 7, closeHour: 19, priceTier: 1, rating: 4.5, interests: ['culture', 'photography', 'views'] }),
      poi({ id: 'dps-monkey', name: 'Sacred Monkey Forest', category: 'nature', area: 'Ubud', lat: -8.5188, lng: 115.2592, visitMinutes: 75, openHour: 8.5, closeHour: 18, priceTier: 1, rating: 4.4, interests: ['nature', 'family'] }),
      poi({ id: 'dps-warung', name: 'Sample warung — Ubud', category: 'restaurant', area: 'Ubud', lat: -8.508, lng: 115.262, visitMinutes: 50, openHour: 11, closeHour: 21, priceTier: 1, rating: 4.5, interests: ['food'] }),
      poi({ id: 'dps-seafood', name: 'Sample seafood shack — Jimbaran', category: 'restaurant', area: 'Jimbaran', lat: -8.7904, lng: 115.161, visitMinutes: 75, openHour: 17, closeHour: 22, priceTier: 2, rating: 4.4, interests: ['food', 'beaches'] }),
    ],
    hotels: [
      hotel({ id: 'dps-h-budget', name: 'Yatra Homestay Ubud (estimate)', area: 'Ubud', lat: -8.51, lng: 115.26, nightlyRate: 55, starRating: 2, rating: 4.3, reviewCount: 390, distanceToCentreKm: 0.6, amenities: ['wifi', 'pool'] }),
      hotel({ id: 'dps-h-comfort', name: 'Yatra Seminyak Stay (estimate)', area: 'Seminyak', lat: -8.684, lng: 115.156, nightlyRate: 130, starRating: 3, rating: 4.5, reviewCount: 1120, distanceToCentreKm: 3.4, amenities: ['wifi', 'pool', 'breakfast'] }),
      hotel({ id: 'dps-h-mid', name: 'Yatra Cliff Uluwatu (estimate)', area: 'Uluwatu', lat: -8.825, lng: 115.09, nightlyRate: 240, starRating: 4, rating: 4.7, reviewCount: 760, distanceToCentreKm: 18, amenities: ['wifi', 'pool', 'spa', 'breakfast'] }),
    ],
  },
  {
    id: 'lis',
    name: 'Lisbon',
    country: 'Portugal',
    countryCode: 'PT',
    region: 'europe',
    lat: 38.7223,
    lng: -9.1393,
    timezone: 'Europe/Lisbon',
    airportName: 'Humberto Delgado',
    costIndex: 1.15,
    coverColor: '#FF8A3D',
    featured: true,
    places: [
      poi({ id: 'lis-alfama', name: 'Alfama', category: 'attraction', area: 'Alfama', lat: 38.712, lng: -9.13, visitMinutes: 120, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.6, interests: ['culture', 'photography', 'history'] }),
      poi({ id: 'lis-jeronimos', name: 'Jerónimos Monastery', category: 'attraction', area: 'Belém', lat: 38.6979, lng: -9.2067, visitMinutes: 90, openHour: 10, closeHour: 17.5, priceTier: 2, rating: 4.7, interests: ['history', 'culture', 'photography'] }),
      poi({ id: 'lis-belem-tower', name: 'Belém Tower', category: 'attraction', area: 'Belém', lat: 38.6916, lng: -9.216, visitMinutes: 60, openHour: 10, closeHour: 17.5, priceTier: 1, rating: 4.5, interests: ['history', 'photography'] }),
      poi({ id: 'lis-lx', name: 'LX Factory', category: 'shopping', area: 'Alcântara', lat: 38.7036, lng: -9.1785, visitMinutes: 90, openHour: 10, closeHour: 19, priceTier: 1, rating: 4.4, interests: ['shopping', 'food', 'photography'] }),
      poi({ id: 'lis-miradouro', name: 'Miradouro da Senhora do Monte', category: 'view', area: 'Graça', lat: 38.719, lng: -9.1326, visitMinutes: 45, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.7, interests: ['photography', 'views', 'relaxed'] }),
      poi({ id: 'lis-time-out', name: 'Time Out Market', category: 'market', area: 'Cais do Sodré', lat: 38.7071, lng: -9.1458, visitMinutes: 75, openHour: 10, closeHour: 22, priceTier: 2, rating: 4.5, interests: ['food', 'nightlife'] }),
      poi({ id: 'lis-pastel', name: 'Sample pastelaria — Belém', category: 'restaurant', area: 'Belém', lat: 38.6975, lng: -9.2033, visitMinutes: 30, openHour: 8, closeHour: 19, priceTier: 1, rating: 4.6, interests: ['food'] }),
      poi({ id: 'lis-tasca', name: 'Sample tasca — Bairro Alto', category: 'restaurant', area: 'Bairro Alto', lat: 38.7126, lng: -9.144, visitMinutes: 70, openHour: 12, closeHour: 23, priceTier: 2, rating: 4.4, interests: ['food', 'nightlife'] }),
    ],
    hotels: [
      hotel({ id: 'lis-h-budget', name: 'Yatra Alfama Rooms (estimate)', area: 'Alfama', lat: 38.7125, lng: -9.131, nightlyRate: 110, starRating: 2, rating: 4.2, reviewCount: 640, distanceToCentreKm: 1.2, amenities: ['wifi'] }),
      hotel({ id: 'lis-h-comfort', name: 'Yatra Baixa Stay (estimate)', area: 'Baixa', lat: 38.713, lng: -9.139, nightlyRate: 180, starRating: 3, rating: 4.5, reviewCount: 980, distanceToCentreKm: 0.3, amenities: ['wifi', 'breakfast'] }),
      hotel({ id: 'lis-h-mid', name: 'Yatra Chiado House (estimate)', area: 'Chiado', lat: 38.7106, lng: -9.142, nightlyRate: 250, starRating: 4, rating: 4.6, reviewCount: 540, distanceToCentreKm: 0.5, amenities: ['wifi', 'breakfast', 'rooftop'] }),
    ],
  },
  {
    id: 'zqn',
    name: 'Queenstown',
    country: 'New Zealand',
    countryCode: 'NZ',
    region: 'oceania',
    lat: -45.0312,
    lng: 168.6626,
    timezone: 'Pacific/Auckland',
    airportName: 'Queenstown Airport',
    costIndex: 1.25,
    coverColor: '#3B5B8C',
    featured: true,
    places: [
      poi({ id: 'zqn-skyline', name: 'Skyline Gondola', category: 'view', area: 'Town Centre', lat: -45.026, lng: 168.659, visitMinutes: 90, openHour: 9, closeHour: 21, priceTier: 3, rating: 4.6, interests: ['adventure', 'views', 'photography'] }),
      poi({ id: 'zqn-glenorchy', name: 'Glenorchy lookout', category: 'nature', area: 'Glenorchy', lat: -44.8503, lng: 168.388, visitMinutes: 120, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.8, interests: ['nature', 'photography', 'adventure'] }),
      poi({ id: 'zqn-arrowtown', name: 'Arrowtown', category: 'attraction', area: 'Arrowtown', lat: -44.9445, lng: 168.834, visitMinutes: 120, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.5, interests: ['history', 'culture', 'family'] }),
      poi({ id: 'zqn-remarkables', name: 'The Remarkables lookout', category: 'nature', area: 'Frankton', lat: -45.052, lng: 168.737, visitMinutes: 90, openHour: 8, closeHour: 18, priceTier: 0, rating: 4.7, interests: ['nature', 'adventure', 'photography'] }),
      poi({ id: 'zqn-lake', name: 'Lake Wakatipu foreshore', category: 'nature', area: 'Town Centre', lat: -45.031, lng: 168.66, visitMinutes: 60, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.6, interests: ['nature', 'relaxed', 'photography'] }),
      poi({ id: 'zqn-ferg', name: 'Sample burger bar — Town Centre', category: 'restaurant', area: 'Town Centre', lat: -45.032, lng: 168.661, visitMinutes: 45, openHour: 11, closeHour: 22, priceTier: 2, rating: 4.4, interests: ['food'] }),
      poi({ id: 'zqn-lamb', name: 'Sample grill — Steamer Wharf', category: 'restaurant', area: 'Town Centre', lat: -45.0328, lng: 168.658, visitMinutes: 70, openHour: 17, closeHour: 22, priceTier: 3, rating: 4.5, interests: ['food'] }),
    ],
    hotels: [
      hotel({ id: 'zqn-h-budget', name: 'Yatra Lodge Queenstown (estimate)', area: 'Frankton', lat: -45.018, lng: 168.74, nightlyRate: 140, starRating: 2, rating: 4.1, reviewCount: 410, distanceToCentreKm: 6.2, amenities: ['wifi', 'parking'] }),
      hotel({ id: 'zqn-h-comfort', name: 'Yatra Lakeview Stay (estimate)', area: 'Town Centre', lat: -45.0315, lng: 168.662, nightlyRate: 240, starRating: 3, rating: 4.4, reviewCount: 890, distanceToCentreKm: 0.3, amenities: ['wifi', 'breakfast'] }),
      hotel({ id: 'zqn-h-mid', name: 'Yatra Remarkables Suites (estimate)', area: 'Town Centre', lat: -45.03, lng: 168.661, nightlyRate: 360, starRating: 4, rating: 4.7, reviewCount: 520, distanceToCentreKm: 0.4, amenities: ['wifi', 'spa', 'breakfast'] }),
    ],
  },
  {
    id: 'par',
    name: 'Paris',
    country: 'France',
    countryCode: 'FR',
    region: 'europe',
    lat: 48.8566,
    lng: 2.3522,
    timezone: 'Europe/Paris',
    airportName: 'Charles de Gaulle / Orly',
    costIndex: 1.15,
    coverColor: '#123B63',
    featured: true,
    places: [
      poi({ id: 'par-eiffel', name: 'Eiffel Tower', category: 'attraction', area: '7th arrondissement', lat: 48.8584, lng: 2.2945, visitMinutes: 120, openHour: 9.5, closeHour: 22.75, priceTier: 3, rating: 4.6, interests: ['photography', 'history', 'family'] }),
      poi({ id: 'par-louvre', name: 'Louvre Museum', category: 'museum', area: '1st arrondissement', lat: 48.8606, lng: 2.3376, visitMinutes: 180, openHour: 9, closeHour: 18, priceTier: 3, rating: 4.7, interests: ['museums', 'culture', 'history'] }),
      poi({ id: 'par-notre', name: 'Notre-Dame precinct', category: 'attraction', area: 'Île de la Cité', lat: 48.853, lng: 2.3499, visitMinutes: 60, openHour: 8, closeHour: 19, priceTier: 0, rating: 4.7, interests: ['history', 'culture', 'photography'] }),
      poi({ id: 'par-marais', name: 'Le Marais', category: 'shopping', area: 'Le Marais', lat: 48.857, lng: 2.362, visitMinutes: 120, openHour: 10, closeHour: 20, priceTier: 2, rating: 4.5, interests: ['shopping', 'food', 'culture'] }),
      poi({ id: 'par-sacre', name: 'Sacré-Cœur', category: 'attraction', area: 'Montmartre', lat: 48.8867, lng: 2.3431, visitMinutes: 75, openHour: 6, closeHour: 22.5, priceTier: 0, rating: 4.6, interests: ['photography', 'culture', 'views'] }),
      poi({ id: 'par-seine', name: 'Seine riverbank', category: 'nature', area: 'Latin Quarter', lat: 48.852, lng: 2.347, visitMinutes: 60, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.5, interests: ['relaxed', 'photography', 'romantic'] }),
      poi({ id: 'par-bistro', name: 'Sample bistro — Saint-Germain', category: 'restaurant', area: 'Saint-Germain', lat: 48.853, lng: 2.333, visitMinutes: 70, openHour: 12, closeHour: 22, priceTier: 2, rating: 4.4, interests: ['food'] }),
      poi({ id: 'par-patisserie', name: 'Sample pâtisserie — Marais', category: 'restaurant', area: 'Le Marais', lat: 48.8575, lng: 2.361, visitMinutes: 30, openHour: 8, closeHour: 19, priceTier: 1, rating: 4.6, interests: ['food'] }),
    ],
    hotels: [
      hotel({ id: 'par-h-budget', name: 'Yatra Latin Quarter Rooms (estimate)', area: 'Latin Quarter', lat: 48.8506, lng: 2.344, nightlyRate: 160, starRating: 2, rating: 4.1, reviewCount: 720, distanceToCentreKm: 1.1, amenities: ['wifi'] }),
      hotel({ id: 'par-h-comfort', name: 'Yatra Marais Stay (estimate)', area: 'Le Marais', lat: 48.8568, lng: 2.362, nightlyRate: 260, starRating: 3, rating: 4.4, reviewCount: 1340, distanceToCentreKm: 0.8, amenities: ['wifi', 'breakfast'] }),
      hotel({ id: 'par-h-mid', name: 'Yatra Seine View (estimate)', area: '7th arrondissement', lat: 48.859, lng: 2.3, nightlyRate: 380, starRating: 4, rating: 4.6, reviewCount: 910, distanceToCentreKm: 3.2, amenities: ['wifi', 'breakfast', 'concierge'] }),
    ],
  },
  {
    id: 'bkk',
    name: 'Bangkok',
    country: 'Thailand',
    countryCode: 'TH',
    region: 'southeast-asia',
    lat: 13.7563,
    lng: 100.5018,
    timezone: 'Asia/Bangkok',
    airportName: 'Suvarnabhumi / Don Mueang',
    costIndex: 0.55,
    coverColor: '#1E6BFF',
    featured: true,
    places: [
      poi({ id: 'bkk-wat-arun', name: 'Wat Arun', category: 'temple', area: 'Thonburi', lat: 13.7437, lng: 100.4889, visitMinutes: 75, openHour: 8, closeHour: 18, priceTier: 1, rating: 4.7, interests: ['culture', 'photography', 'history'] }),
      poi({ id: 'bkk-grand', name: 'Grand Palace', category: 'attraction', area: 'Phra Nakhon', lat: 13.75, lng: 100.4913, visitMinutes: 120, openHour: 8.5, closeHour: 15.5, priceTier: 2, rating: 4.6, interests: ['culture', 'history'] }),
      poi({ id: 'bkk-chatuchak', name: 'Chatuchak Weekend Market', category: 'market', area: 'Chatuchak', lat: 13.7997, lng: 100.55, visitMinutes: 150, openHour: 9, closeHour: 18, priceTier: 1, rating: 4.5, interests: ['shopping', 'food'] }),
      poi({ id: 'bkk-yaowarat', name: 'Yaowarat (Chinatown)', category: 'market', area: 'Samphanthawong', lat: 13.739, lng: 100.51, visitMinutes: 90, openHour: 17, closeHour: 24, priceTier: 1, rating: 4.5, interests: ['food', 'nightlife', 'culture'] }),
      poi({ id: 'bkk-lumpini', name: 'Lumphini Park', category: 'nature', area: 'Pathum Wan', lat: 13.731, lng: 100.541, visitMinutes: 60, openHour: 4.5, closeHour: 21, priceTier: 0, rating: 4.4, interests: ['nature', 'relaxed'] }),
      poi({ id: 'bkk-streetfood', name: 'Sample street-food stall — Yaowarat', category: 'restaurant', area: 'Samphanthawong', lat: 13.7402, lng: 100.509, visitMinutes: 40, openHour: 17, closeHour: 24, priceTier: 1, rating: 4.6, interests: ['food'] }),
      poi({ id: 'bkk-rooftop', name: 'Sample rooftop dinner — Silom', category: 'restaurant', area: 'Silom', lat: 13.724, lng: 100.534, visitMinutes: 80, openHour: 18, closeHour: 24, priceTier: 3, rating: 4.4, interests: ['food', 'nightlife'] }),
    ],
    hotels: [
      hotel({ id: 'bkk-h-budget', name: 'Yatra Khao San Stay (estimate)', area: 'Phra Nakhon', lat: 13.759, lng: 100.497, nightlyRate: 40, starRating: 2, rating: 4.0, reviewCount: 980, distanceToCentreKm: 1.4, amenities: ['wifi'] }),
      hotel({ id: 'bkk-h-comfort', name: 'Yatra Silom Comfort (estimate)', area: 'Silom', lat: 13.726, lng: 100.532, nightlyRate: 90, starRating: 3, rating: 4.4, reviewCount: 1540, distanceToCentreKm: 2.1, amenities: ['wifi', 'pool', 'breakfast'] }),
      hotel({ id: 'bkk-h-mid', name: 'Yatra Riverside Bangkok (estimate)', area: 'Thonburi', lat: 13.738, lng: 100.49, nightlyRate: 160, starRating: 4, rating: 4.6, reviewCount: 870, distanceToCentreKm: 2.8, amenities: ['wifi', 'pool', 'spa'] }),
    ],
  },
  {
    id: 'sin',
    name: 'Singapore',
    country: 'Singapore',
    countryCode: 'SG',
    region: 'southeast-asia',
    lat: 1.3521,
    lng: 103.8198,
    timezone: 'Asia/Singapore',
    airportName: 'Changi',
    costIndex: 0.55,
    coverColor: '#14B8A6',
    featured: true,
    places: [
      poi({ id: 'sin-gardens', name: 'Gardens by the Bay', category: 'nature', area: 'Marina Bay', lat: 1.2816, lng: 103.8636, visitMinutes: 120, openHour: 5, closeHour: 2, priceTier: 2, rating: 4.7, interests: ['nature', 'family', 'photography'] }),
      poi({ id: 'sin-marina', name: 'Marina Bay Sands precinct', category: 'view', area: 'Marina Bay', lat: 1.2834, lng: 103.8607, visitMinutes: 90, openHour: 0, closeHour: 24, priceTier: 0, rating: 4.6, interests: ['photography', 'views'] }),
      poi({ id: 'sin-chinatown', name: 'Chinatown', category: 'market', area: 'Chinatown', lat: 1.283, lng: 103.844, visitMinutes: 90, openHour: 9, closeHour: 22, priceTier: 1, rating: 4.4, interests: ['food', 'culture', 'shopping'] }),
      poi({ id: 'sin-sentosa', name: 'Sentosa beach', category: 'beach', area: 'Sentosa', lat: 1.2494, lng: 103.8303, visitMinutes: 150, openHour: 0, closeHour: 24, priceTier: 1, rating: 4.4, interests: ['beaches', 'family', 'adventure'] }),
      poi({ id: 'sin-hawker', name: 'Sample hawker centre — Chinatown', category: 'restaurant', area: 'Chinatown', lat: 1.2823, lng: 103.8445, visitMinutes: 45, openHour: 10, closeHour: 21, priceTier: 1, rating: 4.6, interests: ['food'] }),
      poi({ id: 'sin-laksa', name: 'Sample laksa stall — Katong', category: 'restaurant', area: 'Katong', lat: 1.306, lng: 103.905, visitMinutes: 40, openHour: 9, closeHour: 20, priceTier: 1, rating: 4.5, interests: ['food'] }),
    ],
    hotels: [
      hotel({ id: 'sin-h-budget', name: 'Yatra Bugis Inn (estimate)', area: 'Bugis', lat: 1.299, lng: 103.855, nightlyRate: 120, starRating: 2, rating: 4.1, reviewCount: 670, distanceToCentreKm: 1.8, amenities: ['wifi'] }),
      hotel({ id: 'sin-h-comfort', name: 'Yatra Chinatown Stay (estimate)', area: 'Chinatown', lat: 1.284, lng: 103.844, nightlyRate: 190, starRating: 3, rating: 4.4, reviewCount: 1020, distanceToCentreKm: 1.2, amenities: ['wifi', 'breakfast'] }),
      hotel({ id: 'sin-h-mid', name: 'Yatra Marina Walk (estimate)', area: 'Marina Bay', lat: 1.281, lng: 103.858, nightlyRate: 320, starRating: 4, rating: 4.6, reviewCount: 1480, distanceToCentreKm: 0.6, amenities: ['wifi', 'pool', 'gym'] }),
    ],
  },
  {
    id: 'syd',
    name: 'Sydney',
    country: 'Australia',
    countryCode: 'AU',
    region: 'oceania',
    lat: -33.8688,
    lng: 151.2093,
    timezone: 'Australia/Sydney',
    airportName: 'Sydney Kingsford Smith',
    costIndex: 1.25,
    coverColor: '#0B1F3A',
    places: compactCityPlaces('syd', -33.8688, 151.2093, ['harbour', 'beaches', 'food']),
    hotels: compactHotels('syd', -33.8688, 151.2093, 180),
  },
  {
    id: 'mel',
    name: 'Melbourne',
    country: 'Australia',
    countryCode: 'AU',
    region: 'oceania',
    lat: -37.8136,
    lng: 144.9631,
    timezone: 'Australia/Melbourne',
    airportName: 'Melbourne Tullamarine',
    costIndex: 1.25,
    coverColor: '#123B63',
    places: compactCityPlaces('mel', -37.8136, 144.9631, ['culture', 'food', 'laneways']),
    hotels: compactHotels('mel', -37.8136, 144.9631, 170),
  },
  {
    id: 'bne',
    name: 'Brisbane',
    country: 'Australia',
    countryCode: 'AU',
    region: 'oceania',
    lat: -27.4698,
    lng: 153.0251,
    timezone: 'Australia/Brisbane',
    airportName: 'Brisbane Airport',
    costIndex: 1.25,
    coverColor: '#1E6BFF',
    places: compactCityPlaces('bne', -27.4698, 153.0251, ['river', 'family']),
    hotels: compactHotels('bne', -27.4698, 153.0251, 150),
  },
  {
    id: 'per',
    name: 'Perth',
    country: 'Australia',
    countryCode: 'AU',
    region: 'oceania',
    lat: -31.9523,
    lng: 115.8613,
    timezone: 'Australia/Perth',
    airportName: 'Perth Airport',
    costIndex: 1.25,
    coverColor: '#14B8A6',
    places: compactCityPlaces('per', -31.9523, 115.8613, ['beaches', 'nature']),
    hotels: compactHotels('per', -31.9523, 115.8613, 155),
  },
  {
    id: 'kyo',
    name: 'Kyoto',
    country: 'Japan',
    countryCode: 'JP',
    region: 'east-asia',
    lat: 35.0116,
    lng: 135.7681,
    timezone: 'Asia/Tokyo',
    airportName: 'Kansai / Itami',
    costIndex: 1.05,
    coverColor: '#0B1F3A',
    places: compactCityPlaces('kyo', 35.0116, 135.7681, ['temples', 'culture', 'history']),
    hotels: compactHotels('kyo', 35.0116, 135.7681, 160),
  },
  {
    id: 'osa',
    name: 'Osaka',
    country: 'Japan',
    countryCode: 'JP',
    region: 'east-asia',
    lat: 34.6937,
    lng: 135.5023,
    timezone: 'Asia/Tokyo',
    airportName: 'Kansai / Itami',
    costIndex: 1.05,
    coverColor: '#FF8A3D',
    places: compactCityPlaces('osa', 34.6937, 135.5023, ['food', 'nightlife']),
    hotels: compactHotels('osa', 34.6937, 135.5023, 150),
  },
  {
    id: 'pkr',
    name: 'Pokhara',
    country: 'Nepal',
    countryCode: 'NP',
    region: 'south-asia',
    lat: 28.2096,
    lng: 83.9856,
    timezone: 'Asia/Kathmandu',
    airportName: 'Pokhara International',
    costIndex: 0.45,
    coverColor: '#1E6BFF',
    places: compactCityPlaces('pkr', 28.2096, 83.9856, ['nature', 'adventure', 'lakes']),
    hotels: compactHotels('pkr', 28.2096, 83.9856, 60),
  },
  {
    id: 'jtr',
    name: 'Santorini',
    country: 'Greece',
    countryCode: 'GR',
    region: 'europe',
    lat: 36.3932,
    lng: 25.4615,
    timezone: 'Europe/Athens',
    airportName: 'Santorini (Thira)',
    costIndex: 1.15,
    coverColor: '#1E6BFF',
    places: compactCityPlaces('jtr', 36.3932, 25.4615, ['views', 'romantic', 'beaches']),
    hotels: compactHotels('jtr', 36.3932, 25.4615, 280),
  },
  {
    id: 'lon',
    name: 'London',
    country: 'United Kingdom',
    countryCode: 'GB',
    region: 'europe',
    lat: 51.5074,
    lng: -0.1278,
    timezone: 'Europe/London',
    airportName: 'Heathrow / Gatwick',
    costIndex: 1.15,
    coverColor: '#123B63',
    places: compactCityPlaces('lon', 51.5074, -0.1278, ['history', 'museums', 'culture']),
    hotels: compactHotels('lon', 51.5074, -0.1278, 240),
  },
  {
    id: 'del',
    name: 'New Delhi',
    country: 'India',
    countryCode: 'IN',
    region: 'south-asia',
    lat: 28.6139,
    lng: 77.209,
    timezone: 'Asia/Kolkata',
    airportName: 'Indira Gandhi International',
    costIndex: 0.45,
    coverColor: '#FF8A3D',
    places: compactCityPlaces('del', 28.6139, 77.209, ['history', 'culture', 'food']),
    hotels: compactHotels('del', 28.6139, 77.209, 80),
  },
  {
    id: 'rom',
    name: 'Rome',
    country: 'Italy',
    countryCode: 'IT',
    region: 'europe',
    lat: 41.9028,
    lng: 12.4964,
    timezone: 'Europe/Rome',
    airportName: 'Fiumicino',
    costIndex: 1.15,
    coverColor: '#14B8A6',
    places: compactCityPlaces('rom', 41.9028, 12.4964, ['history', 'culture', 'food']),
    hotels: compactHotels('rom', 41.9028, 12.4964, 200),
  },
  {
    id: 'nyc',
    name: 'New York',
    country: 'United States',
    countryCode: 'US',
    region: 'north-america',
    lat: 40.7128,
    lng: -74.006,
    timezone: 'America/New_York',
    airportName: 'JFK / Newark / LaGuardia',
    costIndex: 1.2,
    coverColor: '#0B1F3A',
    places: compactCityPlaces('nyc', 40.7128, -74.006, ['culture', 'museums', 'nightlife']),
    hotels: compactHotels('nyc', 40.7128, -74.006, 320),
  },
];

/** Lightweight sample stops for cities that are searchable but not featured. */
function compactCityPlaces(id: string, lat: number, lng: number, interests: string[]): SeedPlace[] {
  return [
    poi({
      id: `${id}-centre`,
      name: 'City centre walk',
      category: 'attraction',
      area: 'Centre',
      lat,
      lng,
      visitMinutes: 90,
      openHour: 8,
      closeHour: 20,
      priceTier: 0,
      rating: 4.4,
      interests,
    }),
    poi({
      id: `${id}-park`,
      name: 'Central park / gardens',
      category: 'nature',
      area: 'Centre',
      lat: lat + 0.008,
      lng: lng + 0.006,
      visitMinutes: 75,
      openHour: 6,
      closeHour: 20,
      priceTier: 0,
      rating: 4.5,
      interests: ['nature', 'relaxed', 'photography'],
    }),
    poi({
      id: `${id}-market`,
      name: 'Local market',
      category: 'market',
      area: 'Centre',
      lat: lat - 0.006,
      lng: lng + 0.004,
      visitMinutes: 70,
      openHour: 8,
      closeHour: 18,
      priceTier: 1,
      rating: 4.3,
      interests: ['food', 'shopping', 'culture'],
    }),
    poi({
      id: `${id}-lunch`,
      name: 'Sample local kitchen',
      category: 'restaurant',
      area: 'Centre',
      lat: lat + 0.003,
      lng: lng - 0.003,
      visitMinutes: 50,
      openHour: 11,
      closeHour: 22,
      priceTier: 1,
      rating: 4.4,
      interests: ['food'],
    }),
    poi({
      id: `${id}-dinner`,
      name: 'Sample neighbourhood restaurant',
      category: 'restaurant',
      area: 'Centre',
      lat: lat - 0.004,
      lng: lng - 0.005,
      visitMinutes: 70,
      openHour: 17,
      closeHour: 23,
      priceTier: 2,
      rating: 4.3,
      interests: ['food'],
    }),
  ];
}

function compactHotels(id: string, lat: number, lng: number, midRate: number): SeedHotel[] {
  return [
    hotel({
      id: `${id}-h-budget`,
      name: 'Yatra Budget Stay (estimate)',
      area: 'Centre',
      lat: lat + 0.01,
      lng: lng - 0.01,
      nightlyRate: Math.round(midRate * 0.55),
      starRating: 2,
      rating: 4.0,
      reviewCount: 320,
      distanceToCentreKm: 2.4,
      amenities: ['wifi'],
    }),
    hotel({
      id: `${id}-h-comfort`,
      name: 'Yatra Comfort Stay (estimate)',
      area: 'Centre',
      lat,
      lng,
      nightlyRate: midRate,
      starRating: 3,
      rating: 4.4,
      reviewCount: 710,
      distanceToCentreKm: 0.6,
      amenities: ['wifi', 'breakfast'],
    }),
    hotel({
      id: `${id}-h-mid`,
      name: 'Yatra Mid-range Stay (estimate)',
      area: 'Centre',
      lat: lat - 0.004,
      lng: lng + 0.005,
      nightlyRate: Math.round(midRate * 1.45),
      starRating: 4,
      rating: 4.6,
      reviewCount: 540,
      distanceToCentreKm: 1.1,
      amenities: ['wifi', 'breakfast', 'gym'],
    }),
  ];
}
