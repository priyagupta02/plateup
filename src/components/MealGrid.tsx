import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';

import { spacing } from '../theme';
import { MealSummary } from '../types';
import { RecipeCard } from './RecipeCard';

interface Props {
  meals: MealSummary[];
  /** Rendered when `meals` is empty (FlatList's ListEmptyComponent). */
  emptyComponent?: React.ReactElement;
  headerComponent?: React.ReactElement;
}

/**
 * Two-column grid of recipe cards. Tapping a card pushes the shared
 * RecipeDetail screen; navigation typing comes from the global
 * ReactNavigation.RootParamList declaration.
 */
export function MealGrid({ meals, emptyComponent, headerComponent }: Props) {
  const navigation = useNavigation();

  const openMeal = useCallback(
    (meal: MealSummary) => {
      navigation.navigate('RecipeDetail', { mealId: meal.idMeal, title: meal.strMeal });
    },
    [navigation],
  );

  return (
    <FlatList
      data={meals}
      keyExtractor={(meal) => meal.idMeal}
      renderItem={({ item }) => <RecipeCard meal={item} onPress={openMeal} />}
      numColumns={2}
      columnWrapperStyle={styles.column}
      contentContainerStyle={[styles.content, meals.length === 0 && styles.empty]}
      ListEmptyComponent={emptyComponent}
      ListHeaderComponent={headerComponent}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  empty: {
    flexGrow: 1,
  },
  column: {
    gap: spacing.lg,
  },
});
