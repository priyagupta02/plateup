import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { skipToken } from '@reduxjs/toolkit/query';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  useFilterByIngredientQuery,
  useGetRandomMealQuery,
  useSearchMealsByNameQuery,
} from '../api/mealdb';
import { Chip } from '../components/Chip';
import { FadeInImage } from '../components/FadeInImage';
import { MealGrid } from '../components/MealGrid';
import { SectionHeader } from '../components/SectionHeader';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { TabScreenProps } from '../navigation/types';
import { colors, radius, shadow, spacing, typography } from '../theme';
import { Meal, MealSummary, toMealSummary } from '../types';

type SearchMode = 'name' | 'ingredient';

const QUICK_SEARCHES: Record<SearchMode, string[]> = {
  name: ['Biryani', 'Pasta', 'Curry', 'Pancakes', 'Tacos'],
  ingredient: ['Chicken', 'Paneer', 'Salmon', 'Chickpeas', 'Mushrooms'],
};

/**
 * Home / Search tab: free-text search by meal name or by main ingredient,
 * with quick-search chips and a random "Surprise me" pick when idle.
 */
export default function HomeScreen(_props: TabScreenProps<'Home'>) {
  const [mode, setMode] = useState<SearchMode>('name');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query.trim());
  const hasQuery = debouncedQuery.length > 0;

  // Hooks must run unconditionally; skipToken disables the inactive one.
  const nameSearch = useSearchMealsByNameQuery(
    mode === 'name' && hasQuery ? debouncedQuery : skipToken,
  );
  const ingredientSearch = useFilterByIngredientQuery(
    mode === 'ingredient' && hasQuery ? debouncedQuery : skipToken,
  );
  const active = mode === 'name' ? nameSearch : ingredientSearch;

  const results: MealSummary[] = useMemo(() => {
    if (!active.data) {
      return [];
    }
    return active.data.map(toMealSummary);
  }, [active.data]);

  const renderResults = () => {
    if (!hasQuery) {
      return <IdleContent onQuickSearch={setQuery} mode={mode} />;
    }
    if (active.isFetching) {
      return <LoadingView label={`Searching for “${debouncedQuery}”…`} />;
    }
    if (active.isError) {
      return <ErrorView onRetry={active.refetch} />;
    }
    return (
      <MealGrid
        meals={results}
        emptyComponent={
          <EmptyView
            icon="search-outline"
            title={`No recipes for “${debouncedQuery}”`}
            message={
              mode === 'ingredient'
                ? 'Try a single main ingredient, like “chicken” or “rice”.'
                : 'Check the spelling or try a broader dish name.'
            }
          />
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={typography.title}>PlateUp</Text>
        <Text style={styles.tagline}>What are we cooking today?</Text>

        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder={mode === 'name' ? 'Search recipes by name…' : 'Search by main ingredient…'}
            placeholderTextColor={colors.textMuted}
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search recipes"
          />
          {query.length > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.modeRow}>
          <Chip label="By name" selected={mode === 'name'} onPress={() => setMode('name')} />
          <Chip
            label="By ingredient"
            selected={mode === 'ingredient'}
            onPress={() => setMode('ingredient')}
          />
        </View>
      </View>

      {renderResults()}
    </SafeAreaView>
  );
}

interface IdleContentProps {
  mode: SearchMode;
  onQuickSearch: (term: string) => void;
}

/** Shown while the search box is empty: quick searches + a random pick. */
function IdleContent({ mode, onQuickSearch }: IdleContentProps) {
  const random = useGetRandomMealQuery();
  const meal = random.data;

  return (
    <View style={styles.idle}>
      <SectionHeader title="Popular right now" subtitle="Tap to search instantly" />
      <View style={styles.chipsRow}>
        {QUICK_SEARCHES[mode].map((term) => (
          <Chip key={term} label={term} onPress={() => onQuickSearch(term)} />
        ))}
      </View>

      <View style={styles.surpriseHeader}>
        <SectionHeader title="Surprise me" subtitle="A random pick from the pantry" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Shuffle random recipe"
          hitSlop={8}
          onPress={random.refetch}
        >
          <Ionicons name="shuffle" size={22} color={colors.accent} />
        </Pressable>
      </View>

      {random.isFetching ? (
        <View style={styles.surpriseLoading}>
          <LoadingView label="Rolling the dice…" />
        </View>
      ) : random.isError ? (
        <ErrorView onRetry={random.refetch} />
      ) : meal ? (
        <RandomMealCard meal={meal} />
      ) : null}
    </View>
  );
}

function RandomMealCard({ meal }: { meal: Meal }) {
  const navigation = useNavigation();
  const subtitle = [meal.strCategory, meal.strArea].filter(Boolean).join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={meal.strMeal}
      onPress={() => navigation.navigate('RecipeDetail', { mealId: meal.idMeal, title: meal.strMeal })}
      style={({ pressed }) => [styles.surpriseCard, pressed && styles.surprisePressed]}
    >
      <FadeInImage source={{ uri: `${meal.strMealThumb}/medium` }} style={styles.surpriseImage} />
      <View style={styles.surpriseBody}>
        <Text style={typography.subheading} numberOfLines={2}>
          {meal.strMeal}
        </Text>
        {subtitle ? <Text style={typography.caption}>{subtitle}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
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
    gap: spacing.md,
  },
  tagline: {
    ...typography.caption,
    marginTop: -spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.text,
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  idle: {
    flex: 1,
    padding: spacing.lg,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  surpriseHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  surpriseLoading: {
    minHeight: 120,
  },
  surpriseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.card,
  },
  surprisePressed: {
    opacity: 0.85,
  },
  surpriseImage: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  surpriseBody: {
    flex: 1,
    gap: spacing.xs,
  },
});
