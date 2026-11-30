import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_PREFERENCES, getPreferences, savePreferences } from '../lib/preferences';

const KEY = 'preferences';

beforeEach(() => AsyncStorage.clear());

describe('preferences', () => {
  test('falls back to the defaults when nothing is stored', async () => {
    expect(await getPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  test('round-trips a saved choice', async () => {
    await savePreferences({ theme: 'dark', textSize: 'large' });
    expect(await getPreferences()).toEqual({ theme: 'dark', textSize: 'large' });
  });

  test('ignores stored values it does not understand', async () => {
    await AsyncStorage.setItem(KEY, JSON.stringify({ theme: 'midnight', textSize: 'huge' }));
    expect(await getPreferences()).toEqual(DEFAULT_PREFERENCES);

    await AsyncStorage.setItem(KEY, 'not json');
    expect(await getPreferences()).toEqual(DEFAULT_PREFERENCES);
  });
});
