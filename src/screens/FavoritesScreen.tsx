import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MealGrid } from '../components/MealGrid';
import { EmptyView, LoadingView } from '../components/StateViews';
import { TabScreenProps } from '../navigation/types';
import { useAppSelector } from '../store/hooks';
import { selectFavoritesList } from '../store/selectors';
import { colors, spacing, typography } from '../theme';

/**
 * Favourites tab: renders straight from the persisted slice — no network
 * needed — so saved recipes are available offline.
 */
export default function FavoritesScreen(_props: TabScreenProps<'Favorites'>) {
  const favorites = useAppSelector(selectFavoritesList);
  const status = useAppSelector((state) => state.favorites.status);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={typography.title}>Favourites</Text>
        <Text style={typography.caption}>
          {favorites.length === 0
            ? 'Recipes you save live here'
            : `${favorites.length} saved ${favorites.length === 1 ? 'recipe' : 'recipes'}`}
        </Text>
      </View>

      {status !== 'ready' ? (
        <LoadingView label="Warming up your favourites…" />
      ) : (
        <MealGrid
          meals={favorites}
          emptyComponent={
            <EmptyView
              icon="heart-outline"
              title="No favourites yet"
              message="Tap the heart on any recipe and it will be saved here, even offline."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
});
