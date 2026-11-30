import '../global.css';

import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import { loadBible } from '@/lib/bible';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    Literata_400Regular: require('../assets/fonts/Literata-Regular.ttf'),
    Literata_600SemiBold: require('../assets/fonts/Literata-SemiBold.ttf'),
  });

  useEffect(() => {
    loadBible().finally(() => setReady(true));
  }, []);

  const loading = !ready || (!fontsLoaded && !fontError);

  useEffect(() => {
    if (!loading) {
      SplashScreen.hideAsync();
    }
  }, [loading]);

  if (loading) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
