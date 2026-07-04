import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGetAreasQuery, useGetCategoriesQuery } from '../api/mealdb';
import { Chip } from '../components/Chip';
import { FadeInImage } from '../components/FadeInImage';
import { SectionHeader } from '../components/SectionHeader';
import { ErrorView, LoadingView } from '../components/StateViews';
import { TabScreenProps } from '../navigation/types';
import { colors, radius, shadow, spacing, typography } from '../theme';
import { Category } from '../types';

/**
 * Browse tab: category grid (with TheMealDB artwork) plus a cuisine
 * chip cloud. Both drill into the shared MealList screen.
 */
export default function BrowseScreen({ navigation }: TabScreenProps<'Browse'>) {
  const categories = useGetCategoriesQuery();
  const areas = useGetAreasQuery();

  if (categories.isLoading || areas.isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <LoadingView label="Setting the table…" />
      </SafeAreaView>
    );
  }

  if (categories.isError || areas.isError) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ErrorView
          onRetry={() => {
            if (categories.isError) categories.refetch();
            if (areas.isError) areas.refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  const openCategory = (category: string) =>
    navigation.navigate('MealList', { filter: { kind: 'category', value: category } });
  const openArea = (area: string) =>
    navigation.navigate('MealList', { filter: { kind: 'area', value: area } });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={categories.data ?? []}
        keyExtractor={(category) => category.idCategory}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CategoryCard category={item} onPress={() => openCategory(item.strCategory)} />
        )}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={typography.title}>Browse</Text>
            <SectionHeader
              title="Cuisines"
              subtitle="Travel the world one plate at a time"
            />
            <View style={styles.chipsRow}>
              {(areas.data ?? []).map((area) => (
                <Chip key={area} label={area} onPress={() => openArea(area)} />
              ))}
            </View>
            <SectionHeader title="Categories" subtitle="From starters to sides" />
          </View>
        }
      />
    </SafeAreaView>
  );
}

interface CategoryCardProps {
  category: Category;
  onPress: () => void;
}

function CategoryCard({ category, onPress }: CategoryCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${category.strCategory} recipes`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <FadeInImage
        source={{ uri: category.strCategoryThumb }}
        style={styles.cardImage}
        resizeMode="contain"
      />
      <Text style={styles.cardTitle} numberOfLines={1}>
        {category.strCategory}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  column: {
    gap: spacing.lg,
  },
  headerBlock: {
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow.card,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  cardImage: {
    width: '100%',
    aspectRatio: 1.6,
  },
  cardTitle: {
    ...typography.subheading,
    fontSize: 15,
  },
});
