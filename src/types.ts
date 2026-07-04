/**
 * Domain types for TheMealDB API (https://www.themealdb.com/api.php).
 */

/** Full meal record returned by search.php / lookup.php / random.php. */
export interface Meal {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strMealThumb: string;
  strTags: string | null;
  strYoutube: string | null;
  strSource: string | null;
  /**
   * TheMealDB flattens ingredients into 20 numbered string pairs
   * (strIngredient1..20 / strMeasure1..20). The index signature keeps the
   * type honest without listing 40 near-identical fields; use
   * {@link getIngredients} to read them safely.
   */
  [key: `strIngredient${number}`]: string | null | undefined;
  [key: `strMeasure${number}`]: string | null | undefined;
}

/** Slim record returned by filter.php (by ingredient / category / area). */
export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
}

/** Category record returned by categories.php. */
export interface Category {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

/** A single measured ingredient extracted from a {@link Meal}. */
export interface IngredientLine {
  name: string;
  measure: string;
}

/** What we persist for a favourited meal — enough to render a card offline. */
export interface FavoriteMeal extends MealSummary {
  /** Epoch ms when the meal was favourited; favourites list sorts by this. */
  addedAt: number;
}

/**
 * Collapses TheMealDB's numbered ingredient columns into a clean list,
 * skipping blank slots.
 */
export function getIngredients(meal: Meal): IngredientLine[] {
  const lines: IngredientLine[] = [];
  for (let i = 1; i <= 20; i += 1) {
    const name = meal[`strIngredient${i}`]?.trim();
    if (!name) {
      continue;
    }
    const measure = meal[`strMeasure${i}`]?.trim() ?? '';
    lines.push({ name, measure });
  }
  return lines;
}

/** Turns a meal into the slim shape stored by the favourites slice. */
export function toMealSummary(meal: Meal | MealSummary): MealSummary {
  return {
    idMeal: meal.idMeal,
    strMeal: meal.strMeal,
    strMealThumb: meal.strMealThumb,
  };
}
