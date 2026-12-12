import { router } from 'expo-router';

// A deep link opens a screen with nothing behind it; fall back to the book list.
export function goBack(): void {
  if (router.canGoBack()) {
    router.back();
    return;
  }

  router.replace('/');
}
