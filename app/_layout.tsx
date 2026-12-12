import '../global.css';

import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useUniwind } from 'uniwind';

import { loadBible } from '@/lib/bible';
import { applyTheme, getPreferences } from '@/lib/preferences';

export { ErrorBoundary } from 'expo-router';

// Rejects on Fast Refresh, where the splash was already kept up.
void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  // Resolved theme of the whole app, so the status bar follows a change made in settings.
  const { theme } = useUniwind();
  const [ready, setReady] = useState(false);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    Literata_400Regular: require('../assets/fonts/Literata-Regular.ttf'),
    Literata_600SemiBold: require('../assets/fonts/Literata-SemiBold.ttf'),
  });

  // A failed load leaves every chapter empty, so it has to be visible and retryable.
  const load = useCallback(
    () =>
      loadBible()
        .then(() => setFailed(false))
        .catch(() => setFailed(true))
        .finally(() => setReady(true)),
    []
  );

  useEffect(() => {
    void load();
  }, [load]);

  // Waiting for the saved theme keeps the first frame from flashing the wrong one.
  useEffect(() => {
    void getPreferences().then((saved) => {
      applyTheme(saved.theme);
      setPreferencesReady(true);
    });
  }, []);

  const loading = !ready || !preferencesReady || (!fontsLoaded && !fontError);

  useEffect(() => {
    if (!loading) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [loading]);

  if (loading) {
    return null;
  }

  if (failed) {
    return (
      <View className="flex-1 items-center justify-center bg-paper px-8">
        <Text className="text-center font-serif text-[18px] text-ink">
          No se pudo abrir el texto de la Biblia.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void load()}
          className="mt-6 rounded bg-accent px-5 py-3">
          <Text className="text-[15px] font-semibold text-paper">Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  // The app theme is chosen in settings, so the status bar must not follow the system one.
  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
