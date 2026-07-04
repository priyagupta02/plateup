import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { FavoriteMeal, MealSummary } from '../types';

export const FAVORITES_STORAGE_KEY = '@plateup/favorites/v1';

interface FavoritesState {
  /** Keyed by meal id for O(1) toggling and lookup. */
  items: Record<string, FavoriteMeal>;
  /** Hydration status — favourites render only once storage has been read. */
  status: 'idle' | 'loading' | 'ready';
}

const initialState: FavoritesState = {
  items: {},
  status: 'idle',
};

/**
 * Loads persisted favourites from AsyncStorage. Dispatched once on app
 * start; writes back to storage are handled by the persistence listener
 * in store/persistence.ts.
 */
export const hydrateFavorites = createAsyncThunk(
  'favorites/hydrate',
  async (): Promise<Record<string, FavoriteMeal>> => {
    try {
      const raw = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) {
        return {};
      }
      return JSON.parse(raw) as Record<string, FavoriteMeal>;
    } catch {
      // Corrupt or unreadable storage should never block app start.
      return {};
    }
  },
);

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite(state, action: PayloadAction<MealSummary>) {
      const { idMeal } = action.payload;
      if (state.items[idMeal]) {
        delete state.items[idMeal];
      } else {
        state.items[idMeal] = { ...action.payload, addedAt: Date.now() };
      }
    },
    removeFavorite(state, action: PayloadAction<string>) {
      delete state.items[action.payload];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavorites.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(hydrateFavorites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'ready';
      })
      .addCase(hydrateFavorites.rejected, (state) => {
        state.status = 'ready';
      });
  },
});

export const { toggleFavorite, removeFavorite } = favoritesSlice.actions;
export default favoritesSlice.reducer;
