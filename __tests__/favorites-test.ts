import AsyncStorage from '@react-native-async-storage/async-storage';

import { getFavorites, onFavoritesChange, sameRef, toggleFavorite } from '../lib/favorites';

const ref = { bookIndex: 42, chapter: 3, verse: 16 };

beforeEach(() => AsyncStorage.clear());

describe('favorites', () => {
  test('starts empty', async () => {
    expect(await getFavorites()).toEqual([]);
  });

  test('saves a verse and removes it again', async () => {
    expect(await toggleFavorite(ref)).toEqual([ref]);
    expect(await getFavorites()).toEqual([ref]);

    expect(await toggleFavorite(ref)).toEqual([]);
    expect(await getFavorites()).toEqual([]);
  });

  test('keeps the newest verse first', async () => {
    const other = { bookIndex: 18, chapter: 23, verse: 1 };

    await toggleFavorite(ref);
    expect(await toggleFavorite(other)).toEqual([other, ref]);
  });

  test('drops entries that do not exist in the text', async () => {
    await AsyncStorage.setItem(
      'favorites',
      JSON.stringify([ref, { bookIndex: 42, chapter: 3, verse: 999 }, 'nope'])
    );

    expect(await getFavorites()).toEqual([ref]);
  });

  test('survives unreadable storage', async () => {
    await AsyncStorage.setItem('favorites', '{not json');

    expect(await getFavorites()).toEqual([]);
  });

  test('tells listeners about every change and stops when unsubscribed', async () => {
    const seen: number[] = [];
    const unsubscribe = onFavoritesChange((saved) => seen.push(saved.length));

    await toggleFavorite(ref);
    await toggleFavorite({ bookIndex: 18, chapter: 23, verse: 1 });
    expect(seen).toEqual([1, 2]);

    unsubscribe();
    await toggleFavorite(ref);
    expect(seen).toEqual([1, 2]);
  });

  test('keeps both verses when two saves start together', async () => {
    const other = { bookIndex: 18, chapter: 23, verse: 1 };

    await Promise.all([toggleFavorite(ref), toggleFavorite(other)]);

    expect(await getFavorites()).toEqual([other, ref]);
  });

  test('a failed save does not block the next one', async () => {
    const setItem = jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('disk full'));

    await expect(toggleFavorite(ref)).rejects.toThrow('disk full');

    setItem.mockRestore();
    expect(await toggleFavorite(ref)).toEqual([ref]);
  });

  test('sameRef compares all three parts', () => {
    expect(sameRef(ref, { ...ref })).toBe(true);
    expect(sameRef(ref, { ...ref, verse: 17 })).toBe(false);
  });
});
