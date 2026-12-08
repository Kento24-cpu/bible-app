import type { VerseRef } from '@/lib/bible';

// Well-known verses, so the daily pick is worth reading instead of a genealogy.
const VERSES: VerseRef[] = [
  { bookIndex: 42, chapter: 3, verse: 16 },
  { bookIndex: 18, chapter: 23, verse: 1 },
  { bookIndex: 49, chapter: 4, verse: 13 },
  { bookIndex: 23, chapter: 29, verse: 11 },
  { bookIndex: 44, chapter: 8, verse: 28 },
  { bookIndex: 19, chapter: 3, verse: 5 },
  { bookIndex: 22, chapter: 41, verse: 10 },
  { bookIndex: 39, chapter: 11, verse: 28 },
  { bookIndex: 5, chapter: 1, verse: 9 },
  { bookIndex: 18, chapter: 46, verse: 1 },
  { bookIndex: 44, chapter: 12, verse: 2 },
  { bookIndex: 45, chapter: 13, verse: 4 },
  { bookIndex: 47, chapter: 5, verse: 22 },
  { bookIndex: 57, chapter: 11, verse: 1 },
  { bookIndex: 58, chapter: 1, verse: 5 },
  { bookIndex: 59, chapter: 5, verse: 7 },
  { bookIndex: 61, chapter: 4, verse: 19 },
  { bookIndex: 4, chapter: 6, verse: 5 },
  { bookIndex: 18, chapter: 27, verse: 1 },
  { bookIndex: 18, chapter: 119, verse: 105 },
  { bookIndex: 42, chapter: 14, verse: 6 },
  { bookIndex: 43, chapter: 1, verse: 8 },
  { bookIndex: 53, chapter: 4, verse: 12 },
  { bookIndex: 41, chapter: 6, verse: 31 },
  { bookIndex: 20, chapter: 3, verse: 1 },
  { bookIndex: 48, chapter: 2, verse: 8 },
  { bookIndex: 50, chapter: 4, verse: 6 },
  { bookIndex: 45, chapter: 10, verse: 13 },
];

const DAY_MS = 86_400_000;

// Local calendar day, so the verse changes at the reader's midnight.
function dayNumber(date: Date): number {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY_MS);
}

export function verseOfTheDay(date: Date = new Date()): VerseRef {
  // Knuth's multiplier spreads consecutive days across the list instead of marching in order.
  return VERSES[(Math.abs(dayNumber(date)) * 2654435761) % VERSES.length];
}
