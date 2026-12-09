import { Share } from 'react-native';

import { formatRef, verseText, type VerseRef } from '@/lib/bible';

export function shareMessage(ref: VerseRef): string {
  return `${formatRef(ref)} — “${verseText(ref) ?? ''}” (Reina-Valera 1909)`;
}

export async function shareVerse(ref: VerseRef): Promise<void> {
  await Share.share({ message: shareMessage(ref) });
}
