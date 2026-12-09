import AsyncStorage from '@react-native-async-storage/async-storage';

import { isBookIndex, isChapter, verseText } from '@/lib/bible';

export type ReadingPosition = { bookIndex: number; chapter: number; verse: number };

const KEY = 'reading-position';

function isValid(value: unknown): value is ReadingPosition {
  if (typeof value !== 'object' || value === null) return false;

  const { bookIndex, chapter, verse } = value as ReadingPosition;

  return (
    Number.isInteger(bookIndex) &&
    isBookIndex(bookIndex) &&
    isChapter(bookIndex, chapter) &&
    verseText({ bookIndex, chapter, verse }) !== undefined
  );
}

export async function getReadingPosition(): Promise<ReadingPosition | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveReadingPosition(position: ReadingPosition): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(position));
}

export async function clearReadingPosition(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
