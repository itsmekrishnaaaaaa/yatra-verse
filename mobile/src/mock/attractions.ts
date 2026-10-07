export type MockAttraction = {
  id: string;
  cityId: string;
  name: string;
  area: string;
  rating: number;
  reviews: string;
  imageUrl: string;
};

export const mockAttractions: MockAttraction[] = [
  {
    id: 'sensoji',
    cityId: 'tyo',
    name: 'Senso-ji Temple',
    area: 'Asakusa, Temple',
    rating: 4.8,
    reviews: '12k+ reviews',
    imageUrl: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800',
  },
  {
    id: 'skytree',
    cityId: 'tyo',
    name: 'Tokyo Skytree',
    area: 'Sumida, Landmark',
    rating: 4.6,
    reviews: '8k+ reviews',
    imageUrl: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=800',
  },
  {
    id: 'shibuya',
    cityId: 'tyo',
    name: 'Shibuya Crossing',
    area: 'Shibuya',
    rating: 4.5,
    reviews: '15k+ reviews',
    imageUrl: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=800',
  },
];
