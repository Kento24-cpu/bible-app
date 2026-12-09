import AsyncStorage from '@react-native-async-storage/async-storage';

import { isBookIndex, isChapter, verseText, type VerseRef } from '@/lib/bible';

const KEY = 'favorites';

// In-memory only: the tab badge follows saves made while the app is open.
const listeners = new Set<(favorites: VerseRef[]) => void>();

// Saves are queued: two fast toggles would otherwise read the same list and drop one.
let queue: Promise<unknown> = Promise.resolve();

let lastRaw: string | null = null;
let lastParsed: VerseRef[] = [];

export function onFavoritesChange(listener: (favorites: VerseRef[]) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isValidRef(value: unknown): value is VerseRef {
  if (typeof value !== 'object' || value === null) return false;

  const { bookIndex, chapter, verse } = value as VerseRef;

  return (
    isBookIndex(bookIndex) && isChapter(bookIndex, chapter) && verseText({ bookIndex, chapter, verse }) !== undefined
  );
}

export function sameRef(a: VerseRef, b: VerseRef): boolean {
  return a.bookIndex === b.bookIndex && a.chapter === b.chapter && a.verse === b.verse;
}

export async function getFavorites(): Promise<VerseRef[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);

    // Validating every entry reads the chapter text, so it runs only when storage changed.
    if (raw !== lastRaw) {
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      lastRaw = raw;
      lastParsed = Array.isArray(parsed) ? parsed.filter(isValidRef) : [];
    }

    return lastParsed;
  } catch {
    return [];
  }
}

// Saved verses are stored as references, not as text, so the asset file stays the single copy.
export function toggleFavorite(ref: VerseRef): Promise<VerseRef[]> {
  const run = queue.then(async () => {
    const favorites = await getFavorites();
    const next = favorites.some((entry) => sameRef(entry, ref))
      ? favorites.filter((entry) => !sameRef(entry, ref))
      : [ref, ...favorites];

    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    listeners.forEach((listener) => listener(next));
    return next;
  });

  // A failed save must not block the ones behind it.
  queue = run.catch(() => {});
  return run;
}
