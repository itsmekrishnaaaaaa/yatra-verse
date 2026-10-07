import { create } from 'zustand';
import { Trip } from '../types';
import { sampleTrip } from '../mock/trip';

type TripPlanStore = {
  current: Trip | null;
  saved: Trip[];
  setCurrent: (trip: Trip | null) => void;
  openSample: () => void;
  saveCurrent: () => void;
};

export const useTripPlan = create<TripPlanStore>((set, get) => ({
  current: null,
  saved: [],
  setCurrent: (trip) => set({ current: trip }),
  openSample: () => set({ current: sampleTrip }),
  saveCurrent: () => {
    const trip = get().current;
    if (!trip) return;
    const savedTrip = { ...trip, status: 'saved' as const };
    set({
      current: savedTrip,
      saved: [savedTrip, ...get().saved.filter((item) => item.id !== trip.id)],
    });
  },
}));
