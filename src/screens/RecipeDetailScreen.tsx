import { Ionicons } from '@expo/vector-icons';
import React, { useLayoutEffect, useMemo } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useGetMealByIdQuery } from '../api/mealdb';
import { FadeInImage } from '../components/FadeInImage';
import { FavoriteButton } from '../components/FavoriteButton';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { RootStackScreenProps } from '../navigation/types';
import { colors, radius, spacing, typography } from '../theme';
import { getIngredients, Meal, toMealSummary } from '../types';

/**
 * Recipe detail: hero image, meta chips, measured ingredients, numbered
 * instructions and a favourite toggle in the navigation header.
 */
export default function RecipeDetailScreen({
  navigation,
  route,
}: RootStackScreenProps<'RecipeDetail'>) {
  const { mealId, title } = route.params;
  const { data: meal, isLoading, isError, refetch } = useGetMealByIdQuery(mealId);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: meal?.strMeal ?? title,
      headerRight: meal
        ? () => <FavoriteButton meal={toMealSummary(meal)} size={24} />
        : undefined,
    });
  }, [navigation, meal, title]);

  if (isLoading) {
    return <LoadingView label="Plating up…" />;
  }
  if (isError) {
    return <ErrorView onRetry={refetch} />;
  }
  if (!meal) {
    return (
      <EmptyView
        title="Recipe not found"
        message="This recipe may have been removed from TheMealDB."
      />
    );
  }

  return <RecipeDetailContent meal={meal} />;
}

function RecipeDetailContent({ meal }: { meal: Meal }) {
  const ingredients = useMemo(() => getIngredients(meal), [meal]);
  const steps = useMemo(() => splitInstructions(meal.strInstructions), [meal.strInstructions]);
  const tags = useMemo(
    () =>
      (meal.strTags ?? '')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    [meal.strTags],
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <FadeInImage source={{ uri: meal.strMealThumb }} style={styles.hero} resizeMode="cover" />

      <View style={styles.section}>
        <Text style={typography.title}>{meal.strMeal}</Text>
        <View style={styles.metaRow}>
          {meal.strCategory ? <MetaPill icon="pricetag-outline" label={meal.strCategory} /> : null}
          {meal.strArea ? <MetaPill icon="earth-outline" label={meal.strArea} /> : null}
          {tags.map((tag) => (
            <MetaPill key={tag} icon="bookmark-outline" label={tag} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={typography.heading}>Ingredients</Text>
        <View style={styles.ingredientsCard}>
          {ingredients.map((line, index) => (
            <View
              key={`${line.name}-${index}`}
              style={[styles.ingredientRow, index > 0 && styles.ingredientDivider]}
            >
              <Text style={styles.ingredientName}>{line.name}</Text>
              <Text style={styles.ingredientMeasure}>{line.measure}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={typography.heading}>Instructions</Text>
        {steps.map((step, index) => (
          <View key={index} style={styles.stepRow}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>

      {meal.strYoutube ? (
        <Pressable
          accessibilityRole="link"
          onPress={() => Linking.openURL(meal.strYoutube!)}
          style={({ pressed }) => [styles.videoButton, pressed && styles.videoPressed]}
        >
          <Ionicons name="logo-youtube" size={20} color={colors.white} />
          <Text style={styles.videoLabel}>Watch video tutorial</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

/** Splits TheMealDB's free-form instruction blob into readable steps. */
function splitInstructions(instructions: string | null): string[] {
  if (!instructions) {
    return [];
  }
  return instructions
    .split(/\r?\n+/)
    .map((line) => line.replace(/^\s*(step\s*)?\d+[.):]?\s*/i, '').trim())
    .filter((line) => line.length > 1);
}

function MetaPill({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.metaPill}>
      <Ionicons name={icon} size={13} color={colors.accentDark} />
      <Text style={styles.metaLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxl,
  },
  hero: {
    width: '100%',
    aspectRatio: 1.4,
    backgroundColor: colors.surface,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  metaLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.accentDark,
  },
  ingredientsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  ingredientDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  ingredientName: {
    ...typography.body,
    flex: 1,
  },
  ingredientMeasure: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.accentDark,
  },
  stepRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accentDark,
  },
  stepText: {
    ...typography.body,
    flex: 1,
  },
  videoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  videoPressed: {
    backgroundColor: colors.accentDark,
  },
  videoLabel: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});
