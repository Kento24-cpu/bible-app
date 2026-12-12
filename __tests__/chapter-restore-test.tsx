import { render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import ChapterScreen from '../app/chapter/[index]/[chapter]';

let mockParams: Record<string, string> = {};

// Focus effects run as plain effects here, so the saved position is restored on mount.
jest.mock('expo-router', () => {
  const React = require('react');

  return {
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
    useLocalSearchParams: () => mockParams,
    useFocusEffect: (effect: () => void) => React.useEffect(effect, [effect]),
  };
});

jest.setTimeout(15000);

beforeEach(() => AsyncStorage.clear());

describe('<ChapterScreen /> restored position', () => {
  test('reopens at the verse where the reader stopped', async () => {
    mockParams = { index: '42', chapter: '3' };
    await AsyncStorage.setItem(
      'reading-position',
      JSON.stringify({ bookIndex: 42, chapter: 3, verse: 16 })
    );

    const { getByText } = await render(<ChapterScreen />);

    await waitFor(() => getByText('Aquí te quedaste · versículo 16'));
  });

  test('ignores a position saved in another chapter', async () => {
    mockParams = { index: '42', chapter: '4' };
    await AsyncStorage.setItem(
      'reading-position',
      JSON.stringify({ bookIndex: 42, chapter: 3, verse: 16 })
    );

    const { getByText, queryByText } = await render(<ChapterScreen />);

    getByText('4 / 21');
    await waitFor(() => expect(queryByText(/Aquí te quedaste/)).toBeNull());
  });
});
