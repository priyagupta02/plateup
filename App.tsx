import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import RootNavigator from './src/navigation/RootNavigator';
import { hydrateFavorites } from './src/store/favoritesSlice';
import { useAppDispatch } from './src/store/hooks';
import { store } from './src/store';

/** Kicks off one-time startup work that needs the store (inside Provider). */
function Bootstrap({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(hydrateFavorites());
  }, [dispatch]);

  return <>{children}</>;
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <Bootstrap>
          <RootNavigator />
          <StatusBar style="dark" />
        </Bootstrap>
      </SafeAreaProvider>
    </Provider>
  );
}
