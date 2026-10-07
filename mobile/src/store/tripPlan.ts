import { create } from 'zustand';
import type { Trip, UpcomingTrip } from '../types';
import { sampleTrip } from '../mock/trip';
import {
  deleteTripFromAccount,
  fetchTrip,
  listMyTrips,
  saveTripToAccount,
} from '../services/tripService';

type TripPlanStore = {
  current: Trip | null;
  /** The signed-in user's saved trips, as returned by GET /api/trips. */
  saved: UpcomingTrip[];
  savedStatus: 'idle' | 'loading' | 'ready' | 'error';
  savedError: string | null;
  setCurrent: (trip: Trip | null) => void;
  openSample: () => void;
  loadSaved: () => Promise<void>;
  /** Saves to the account. Rejects with a user-facing error on failure. */
  saveTrip: (trip: Trip) => Promise<void>;
  unsaveTrip: (id: string) => Promise<void>;
  /** Loads a saved trip from the server and makes it current. */
  openSavedTrip: (id: string) => Promise<void>;
  clearSaved: () => void;
};

export const useTripPlan = create<TripPlanStore>((set, get) => ({
  current: null,
  saved: [],
  savedStatus: 'idle',
  savedError: null,

  setCurrent: (trip) => set({ current: trip }),
  openSample: () => set({ current: sampleTrip }),

  loadSaved: async () => {
    set({ savedStatus: 'loading', savedError: null });
    try {
      set({ saved: await listMyTrips(), savedStatus: 'ready' });
    } catch (err) {
      set({ savedStatus: 'error', savedError: err instanceof Error ? err.message : 'Could not load your trips.' });
    }
  },

  saveTrip: async (trip) => {
    await saveTripToAccount(trip.id);
    const current = get().current;
    if (current?.id === trip.id) set({ current: { ...current, status: 'saved' } });
    void get().loadSaved();
  },

  unsaveTrip: async (id) => {
    await deleteTripFromAccount(id);
    const current = get().current;
    set({
      saved: get().saved.filter((item) => item.id !== id),
      current: current?.id === id ? { ...current, status: 'planned' } : current,
    });
  },

  openSavedTrip: async (id) => {
    set({ current: await fetchTrip(id) });
  },

  clearSaved: () => set({ saved: [], savedStatus: 'idle', savedError: null }),
}));
