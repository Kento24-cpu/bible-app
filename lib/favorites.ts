import AsyncStorage from '@react-native-async-storage/async-storage';

import { BOOKS, chapterCount, verseText, type VerseRef } from '@/lib/bible';

const KEY = 'favorites';

// In-memory only: the tab badge follows saves made while the app is open.
const listeners = new Set<(favorites: VerseRef[]) => void>();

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
    Number.isInteger(bookIndex) &&
    bookIndex >= 0 &&
    bookIndex < BOOKS.length &&
    Number.isInteger(chapter) &&
    chapter >= 1 &&
    chapter <= chapterCount(bookIndex) &&
    Number.isInteger(verse) &&
    verseText({ bookIndex, chapter, verse }) !== undefined
  );
}

export function sameRef(a: VerseRef, b: VerseRef): boolean {
  return a.bookIndex === b.bookIndex && a.chapter === b.chapter && a.verse === b.verse;
}

export async function getFavorites(): Promise<VerseRef[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidRef) : [];
  } catch {
    return [];
  }
}

// Saved verses are stored as references, not as text, so the asset file stays the single copy.
export async function toggleFavorite(ref: VerseRef): Promise<VerseRef[]> {
  const favorites = await getFavorites();
  const next = favorites.some((entry) => sameRef(entry, ref))
    ? favorites.filter((entry) => !sameRef(entry, ref))
    : [ref, ...favorites];

  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener(next));
  return next;
}
