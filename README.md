# PlateUp 🍽️

**Find your next favourite meal — search thousands of recipes by name, ingredient, cuisine or category.**

PlateUp is a recipe-finder mobile app built with React Native (Expo) and TypeScript on top of the free [TheMealDB](https://www.themealdb.com/api.php) API. It is part of [Priya Gupta's portfolio](https://priyagupta02.github.io).

## Features

- **Recipe search** — free-text search by dish name, or switch modes to search by main ingredient, with debounced-as-you-type results and quick-search chips.
- **Browse** — explore every TheMealDB category (with artwork) and cuisine, drilling into a filtered recipe grid.
- **Recipe detail** — hero image, category/cuisine/tag chips, measured ingredient list, numbered step-by-step instructions and a video-tutorial link when available.
- **Favourites** — heart any recipe from a card or the detail header; favourites persist across restarts and render fully offline.
- **Polished UX** — smooth fade-in thumbnails, native stack transitions, and dedicated loading / empty / error (with retry) states on every remote screen.

## Architecture

- **State** — Redux Toolkit with fully typed slices and typed `useAppDispatch` / `useAppSelector` hooks (`src/store/hooks.ts`).
- **Data fetching & caching** — RTK Query (`createApi`, `src/api/mealdb.ts`) owns all TheMealDB endpoints. Responses are cached per-argument and kept warm for five minutes after their last subscriber unmounts, so back-navigation and repeated searches resolve instantly without refetching.
- **Persistence** — the favourites slice is hydrated from AsyncStorage on app start (`hydrateFavorites` thunk) and written back by a listener middleware (`src/store/persistence.ts`) that debounces rapid toggles into a single storage write.
- **Navigation** — React Navigation: a native stack hosts a bottom-tab navigator (Search, Browse, Favourites) and pushes the shared recipe-detail and filtered-list screens on top; param lists are typed end-to-end (`src/navigation/types.ts`).
- **Theming** — a small token file (`src/theme.ts`) with the violet accent, spacing scale and type styles; all styling is plain `StyleSheet`.

```
src/
├── api/          # RTK Query API slice (TheMealDB)
├── components/   # RecipeCard, MealGrid, state views, chips…
├── hooks/        # useDebouncedValue
├── navigation/   # RootNavigator + typed param lists
├── screens/      # Home (search), Browse, MealList, RecipeDetail, Favourites
├── store/        # store, typed hooks, favourites slice, persistence listener
├── theme.ts      # design tokens
└── types.ts      # TheMealDB domain types + helpers
```

## Tech stack

- [Expo](https://expo.dev) (React Native) + TypeScript (strict)
- [Redux Toolkit](https://redux-toolkit.js.org) + RTK Query
- [React Navigation](https://reactnavigation.org) (native stack + bottom tabs)
- [`@react-native-async-storage/async-storage`](https://react-native-async-storage.github.io/async-storage/)
- [TheMealDB](https://www.themealdb.com/api.php) free API (no key required)

## Running locally

```bash
npm install
npx expo start
```

Then press `i` / `a` for the iOS Simulator or an Android emulator, or scan the QR code with the Expo Go app.

## License

MIT © Priya Gupta
