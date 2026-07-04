import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadow, spacing, typography } from '../theme';
import { MealSummary } from '../types';
import { FadeInImage } from './FadeInImage';
import { FavoriteButton } from './FavoriteButton';

interface Props {
  meal: MealSummary;
  onPress: (meal: MealSummary) => void;
  /** Optional subtitle line, e.g. category · area on search results. */
  subtitle?: string;
}

/**
 * The standard meal card used on every list surface (search, browse
 * results, favourites) so recipes look identical wherever they appear.
 */
export function RecipeCard({ meal, onPress, subtitle }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={meal.strMeal}
      onPress={() => onPress(meal)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        <FadeInImage
          source={{ uri: `${meal.strMealThumb}/medium` }}
          style={styles.image}
          resizeMode="cover"
        />
        <FavoriteButton meal={meal} size={18} onImage style={styles.heart} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {meal.strMeal}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.card,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  imageWrap: {
    aspectRatio: 1.25,
    backgroundColor: colors.surface,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  heart: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
  body: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  title: {
    ...typography.subheading,
    fontSize: 15,
    lineHeight: 20,
  },
  subtitle: {
    ...typography.caption,
  },
});
