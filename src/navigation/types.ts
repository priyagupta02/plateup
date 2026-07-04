import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

/** How a meal list is sourced — mirrors TheMealDB's three filter endpoints. */
export type MealListFilter =
  | { kind: 'ingredient'; value: string }
  | { kind: 'category'; value: string }
  | { kind: 'area'; value: string };

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  RecipeDetail: { mealId: string; title: string };
  MealList: { filter: MealListFilter };
};

export type TabParamList = {
  Home: undefined;
  Browse: undefined;
  Favorites: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  // Lets `useNavigation()` infer the root param list app-wide.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
