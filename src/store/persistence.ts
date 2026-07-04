import AsyncStorage from '@react-native-async-storage/async-storage';
import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import { FAVORITES_STORAGE_KEY, removeFavorite, toggleFavorite } from './favoritesSlice';
import type { RootState } from './index';

/**
 * Persists the favourites slice to AsyncStorage whenever it changes.
 *
 * A listener middleware (rather than a manual `store.subscribe`) keeps the
 * write path declarative: it only fires for favourites actions, and
 * `cancelActiveListeners` + a short delay coalesce rapid toggles into a
 * single storage write.
 */
export const persistenceListener = createListenerMiddleware();

persistenceListener.startListening({
  matcher: isAnyOf(toggleFavorite, removeFavorite),
  effect: async (_action, listenerApi) => {
    // Debounce: restart the timer if another favourites action arrives.
    listenerApi.cancelActiveListeners();
    await listenerApi.delay(250);

    const { items } = (listenerApi.getState() as RootState).favorites;
    try {
      await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // A failed write is non-fatal; the next toggle retries.
    }
  },
});
