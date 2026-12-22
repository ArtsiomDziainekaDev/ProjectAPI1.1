import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { ThemeProvider, DefaultTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { store } from '../src/store';
import { checkAuth, logout } from '../src/store/slices/authSlice';
import { setOnUnauthorized } from '../src/api/client';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { useAppDispatch } from '../src/hooks/useRedux';
import { PaperProvider } from 'react-native-paper';
import { View } from 'react-native';
import { colors } from '../src/theme/colors';
import { I18nProvider } from '../src/i18n';

function RootLayoutNav(): React.JSX.Element {
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout(): React.JSX.Element {
  useEffect(() => {
    setOnUnauthorized(() => store.dispatch(logout()));
  }, []);

  return (
    <I18nProvider>
      <ErrorBoundary>
        <StatusBar style="dark" />
        <Provider store={store}>
          <PaperProvider
            theme={{
              dark: false,
              colors: {
                primary: colors.primary,
                background: colors.background,
                surface: colors.surface,
                error: colors.error,
              },
            }}
          >
            <ThemeProvider value={{ ...DefaultTheme, colors: {
              ...DefaultTheme.colors,
              primary: colors.primary,
              background: colors.background,
              card: colors.surface,
              text: colors.text,
              border: colors.border,
              notification: colors.error,
            } }}>
              <View style={{ flex: 1, backgroundColor: colors.background }}>
                <RootLayoutNav />
              </View>
            </ThemeProvider>
          </PaperProvider>
        </Provider>
      </ErrorBoundary>
    </I18nProvider>
  );
}
