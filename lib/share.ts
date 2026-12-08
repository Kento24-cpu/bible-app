import { Share } from 'react-native';

import { BOOKS, verseText, type VerseRef } from '@/lib/bible';

export function shareMessage(ref: VerseRef): string {
  const { bookIndex, chapter, verse } = ref;

  return `${BOOKS[bookIndex]} ${chapter}:${verse} — “${verseText(ref) ?? ''}” (Reina-Valera 1909)`;
}

export async function shareVerse(ref: VerseRef): Promise<void> {
  await Share.share({ message: shareMessage(ref) });
}
