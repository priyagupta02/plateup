import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleFavorite } from '../store/favoritesSlice';
import { selectIsFavorite } from '../store/selectors';
import { colors } from '../theme';
import { MealSummary } from '../types';

interface Props {
  meal: MealSummary;
  size?: number;
  /** Draw a translucent disc behind the heart (for use over images). */
  onImage?: boolean;
  style?: ViewStyle;
}

/**
 * Heart toggle wired straight to the favourites slice, so any instance
 * (card overlay, detail header) stays in sync automatically.
 */
export function FavoriteButton({ meal, size = 22, onImage = false, style }: Props) {
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector((state) => selectIsFavorite(state, meal.idMeal));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
      hitSlop={8}
      onPress={() => dispatch(toggleFavorite(meal))}
      style={({ pressed }) => [
        onImage && styles.disc,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ionicons
        name={isFavorite ? 'heart' : 'heart-outline'}
        size={size}
        color={isFavorite ? colors.danger : onImage ? colors.white : colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  disc: {
    backgroundColor: colors.overlay,
    borderRadius: 999,
    padding: 6,
  },
  pressed: {
    transform: [{ scale: 0.88 }],
  },
});
