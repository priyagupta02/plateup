import { createSelector } from '@reduxjs/toolkit';

import { FavoriteMeal } from '../types';
import type { RootState } from './index';

const selectFavoriteItems = (state: RootState) => state.favorites.items;

/** Favourites as a list, most recently added first. */
export const selectFavoritesList = createSelector(
  [selectFavoriteItems],
  (items): FavoriteMeal[] =>
    Object.values(items).sort((a, b) => b.addedAt - a.addedAt),
);

export const selectIsFavorite = (state: RootState, mealId: string): boolean =>
  mealId in state.favorites.items;

export const selectFavoritesCount = (state: RootState): number =>
  Object.keys(state.favorites.items).length;
