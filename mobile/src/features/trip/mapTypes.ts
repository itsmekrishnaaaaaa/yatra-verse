import type { ItineraryItem } from '../../types';

export type MapStop = ItineraryItem & { place: NonNullable<ItineraryItem['place']> };

export type MapHotel = { name: string; lat: number; lng: number };

export type TripMapCanvasProps = {
  stops: MapStop[];
  hotel: MapHotel | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Space reserved at the bottom for the floating detail card. */
  bottomInset: number;
};
