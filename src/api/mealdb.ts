import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { Category, Meal, MealSummary } from '../types';

/** TheMealDB wraps every list response in a `meals` array that is null when empty. */
interface MealsResponse<T> {
  meals: T[] | null;
}

interface CategoriesResponse {
  categories: Category[] | null;
}

/**
 * RTK Query slice for TheMealDB (free tier, test key "1" baked into the URL).
 *
 * Every endpoint normalises the API's `meals: null` convention into an empty
 * array (or `null` for single lookups) so screens never special-case it.
 * Responses are cached per-argument by RTK Query; `keepUnusedDataFor` keeps
 * recently viewed data warm for five minutes after the last subscriber
 * unmounts, which makes back-navigation and repeat searches instant.
 */
export const mealdbApi = createApi({
  reducerPath: 'mealdbApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://www.themealdb.com/api/json/v1/1/',
  }),
  keepUnusedDataFor: 300,
  endpoints: (builder) => ({
    /** Free-text search by meal name (`search.php?s=`). Returns full meals. */
    searchMealsByName: builder.query<Meal[], string>({
      query: (name) => ({ url: 'search.php', params: { s: name } }),
      transformResponse: (response: MealsResponse<Meal>) => response.meals ?? [],
    }),

    /** Filter by main ingredient (`filter.php?i=`). Returns slim summaries. */
    filterByIngredient: builder.query<MealSummary[], string>({
      query: (ingredient) => ({ url: 'filter.php', params: { i: ingredient } }),
      transformResponse: (response: MealsResponse<MealSummary>) => response.meals ?? [],
    }),

    /** Filter by category (`filter.php?c=`), e.g. "Seafood". */
    filterByCategory: builder.query<MealSummary[], string>({
      query: (category) => ({ url: 'filter.php', params: { c: category } }),
      transformResponse: (response: MealsResponse<MealSummary>) => response.meals ?? [],
    }),

    /** Filter by cuisine / area (`filter.php?a=`), e.g. "Indian". */
    filterByArea: builder.query<MealSummary[], string>({
      query: (area) => ({ url: 'filter.php', params: { a: area } }),
      transformResponse: (response: MealsResponse<MealSummary>) => response.meals ?? [],
    }),

    /** All categories with thumbnails and descriptions (`categories.php`). */
    getCategories: builder.query<Category[], void>({
      query: () => 'categories.php',
      transformResponse: (response: CategoriesResponse) => response.categories ?? [],
    }),

    /** All cuisine names (`list.php?a=list`). */
    getAreas: builder.query<string[], void>({
      query: () => ({ url: 'list.php', params: { a: 'list' } }),
      transformResponse: (response: MealsResponse<{ strArea: string }>) =>
        (response.meals ?? []).map((entry) => entry.strArea),
    }),

    /** Full meal detail by id (`lookup.php?i=`). */
    getMealById: builder.query<Meal | null, string>({
      query: (id) => ({ url: 'lookup.php', params: { i: id } }),
      transformResponse: (response: MealsResponse<Meal>) => response.meals?.[0] ?? null,
    }),

    /** One random meal (`random.php`) — powers the Home "Surprise me" card. */
    getRandomMeal: builder.query<Meal | null, void>({
      query: () => 'random.php',
      transformResponse: (response: MealsResponse<Meal>) => response.meals?.[0] ?? null,
    }),
  }),
});

export const {
  useSearchMealsByNameQuery,
  useFilterByIngredientQuery,
  useFilterByCategoryQuery,
  useFilterByAreaQuery,
  useGetCategoriesQuery,
  useGetAreasQuery,
  useGetMealByIdQuery,
  useGetRandomMealQuery,
} = mealdbApi;
