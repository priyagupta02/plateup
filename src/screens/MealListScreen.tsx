import { skipToken } from '@reduxjs/toolkit/query';
import React, { useLayoutEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  useFilterByAreaQuery,
  useFilterByCategoryQuery,
  useFilterByIngredientQuery,
} from '../api/mealdb';
import { MealGrid } from '../components/MealGrid';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { MealListFilter, RootStackScreenProps } from '../navigation/types';
import { colors } from '../theme';

const TITLES: Record<MealListFilter['kind'], (value: string) => string> = {
  category: (value) => value,
  area: (value) => `${value} cuisine`,
  ingredient: (value) => `With ${value}`,
};

/**
 * Shared results screen for the three TheMealDB filters (category,
 * cuisine/area, main ingredient). All three query hooks are mounted and
 * `skipToken` disables the two that don't match the route's filter.
 */
export default function MealListScreen({ navigation, route }: RootStackScreenProps<'MealList'>) {
  const { filter } = route.params;

  const byCategory = useFilterByCategoryQuery(
    filter.kind === 'category' ? filter.value : skipToken,
  );
  const byArea = useFilterByAreaQuery(filter.kind === 'area' ? filter.value : skipToken);
  const byIngredient = useFilterByIngredientQuery(
    filter.kind === 'ingredient' ? filter.value : skipToken,
  );

  const active =
    filter.kind === 'category' ? byCategory : filter.kind === 'area' ? byArea : byIngredient;

  useLayoutEffect(() => {
    navigation.setOptions({ title: TITLES[filter.kind](filter.value) });
  }, [navigation, filter]);

  return (
    <View style={styles.container}>
      {active.isLoading ? (
        <LoadingView />
      ) : active.isError ? (
        <ErrorView onRetry={active.refetch} />
      ) : (
        <MealGrid
          meals={active.data ?? []}
          emptyComponent={
            <EmptyView
              title="Nothing on the menu"
              message="TheMealDB has no recipes for this filter yet."
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
