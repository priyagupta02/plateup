import { configureStore } from '@reduxjs/toolkit';

import { mealdbApi } from '../api/mealdb';
import favoritesReducer from './favoritesSlice';
import { persistenceListener } from './persistence';

export const store = configureStore({
  reducer: {
    favorites: favoritesReducer,
    [mealdbApi.reducerPath]: mealdbApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      // Listener runs before the API middleware; order is not significant
      // here, but prepend keeps persistence independent of query internals.
      .prepend(persistenceListener.middleware)
      .concat(mealdbApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
