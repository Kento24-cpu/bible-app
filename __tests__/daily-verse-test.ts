import { verseText } from '../lib/bible';
import { verseOfTheDay } from '../lib/daily-verse';

const DAY_MS = 86_400_000;

describe('verse of the day', () => {
  test('is stable within a day', () => {
    const morning = new Date(2026, 0, 15, 7, 30);
    const evening = new Date(2026, 0, 15, 23, 10);

    expect(verseOfTheDay(morning)).toEqual(verseOfTheDay(evening));
  });

  test('changes from one day to the next', () => {
    const today = new Date(2026, 0, 15);
    const tomorrow = new Date(today.getTime() + DAY_MS);

    expect(verseOfTheDay(today)).not.toEqual(verseOfTheDay(tomorrow));
  });

  test('only picks verses this translation has', () => {
    const start = new Date(2026, 0, 1).getTime();

    for (let day = 0; day < 400; day += 1) {
      expect(verseText(verseOfTheDay(new Date(start + day * DAY_MS)))).toBeTruthy();
    }
  });
});
