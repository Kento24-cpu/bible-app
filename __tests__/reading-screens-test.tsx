import { fireEvent, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import BookScreen from '../app/book/[index]';
import ChapterScreen from '../app/chapter/[index]/[chapter]';

let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  useLocalSearchParams: () => mockParams,
  useFocusEffect: () => {},
  Stack: { Screen: () => null },
}));

describe('reading screens', () => {
  test('chapter screen renders verses and navigation', async () => {
    mockParams = { index: '42', chapter: '3' };
    const { getAllByText, getByText } = await render(<ChapterScreen />);
    expect(getAllByText(/Nicodemo/).length).toBeGreaterThan(0);
    getByText('3 / 21');
    getByText('Anterior');
    getByText('Siguiente');
  });

  test('chapter screen hides navigation at chapter boundaries', async () => {
    mockParams = { index: '0', chapter: '1' };
    const { getByText, queryByText } = await render(<ChapterScreen />);
    expect(queryByText('Anterior')).toBeNull();
    getByText('Siguiente');
  });

  test('a selected verse can be saved and shared', async () => {
    await AsyncStorage.clear();
    mockParams = { index: '42', chapter: '3' };

    const { getByLabelText, getByText, queryByText } = await render(<ChapterScreen />);

    expect(queryByText('Compartir')).toBeNull();

    fireEvent.press(getByLabelText(/^Versículo 1:/));

    await waitFor(() => getByText('Compartir'));
    fireEvent.press(getByText('Guardar'));

    await waitFor(() => getByText('Guardado'));
    expect(await AsyncStorage.getItem('favorites')).toContain('"verse":1');
  });

  test('book screen renders the chapter grid', async () => {
    mockParams = { index: '42' };
    const { getByText } = await render(<BookScreen />);
    getByText('1');
    getByText('10');
  });

  test('invalid route params render nothing', async () => {
    mockParams = { index: 'abc', chapter: '3' };
    expect((await render(<ChapterScreen />)).toJSON()).toBeNull();

    mockParams = { index: '42', chapter: '99' };
    expect((await render(<ChapterScreen />)).toJSON()).toBeNull();

    mockParams = { index: '66' };
    expect((await render(<BookScreen />)).toJSON()).toBeNull();
  });
});
