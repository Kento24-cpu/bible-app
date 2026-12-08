import { fireEvent, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import FavoritesScreen from '../app/(tabs)/favorites';

jest.mock('expo-router', () => {
  const React = require('react');

  return {
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
    useFocusEffect: (effect: () => void) => React.useEffect(effect, [effect]),
  };
});

// The first render pays for the bible load and CI runners are slower than a laptop.
jest.setTimeout(15000);

beforeEach(() => AsyncStorage.clear());

describe('<FavoritesScreen />', () => {
  test('explains how to save a verse when empty', async () => {
    const { getByText } = await render(<FavoritesScreen />);

    getByText(/Todavía no guardaste versículos/);
  });

  test('lists a saved verse and removes it', async () => {
    await AsyncStorage.setItem(
      'favorites',
      JSON.stringify([{ bookIndex: 42, chapter: 3, verse: 16 }])
    );

    const { getAllByText, getByLabelText, getByText, queryByText } = await render(
      <FavoritesScreen />
    );

    await waitFor(() => getByText('Juan 3:16'));
    expect(getAllByText(/de tal manera amó Dios/).length).toBeGreaterThan(0);

    fireEvent.press(getByLabelText('Quitar Juan 3:16 de favoritos'));

    await waitFor(() => expect(queryByText('Juan 3:16')).toBeNull());
    expect(await AsyncStorage.getItem('favorites')).toBe('[]');
  });
});
