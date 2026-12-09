import { fireEvent, render, waitFor } from '@testing-library/react-native';

import RootLayout from '../app/_layout';

jest.mock('../global.css', () => ({}));

jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve()),
  hideAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-router', () => {
  const Stack = () => null;

  return { Stack: Object.assign(Stack, { Screen: () => null }), ErrorBoundary: () => null };
});

jest.mock('../lib/bible', () => ({ loadBible: jest.fn() }));

const { loadBible } = jest.requireMock('../lib/bible') as { loadBible: jest.Mock };

describe('<RootLayout />', () => {
  test('reports a failed text load and retries it', async () => {
    loadBible.mockRejectedValueOnce(new Error('asset missing'));

    const { getByText, queryByText } = await render(<RootLayout />);

    await waitFor(() => getByText(/No se pudo abrir el texto de la Biblia/));

    loadBible.mockResolvedValueOnce(undefined);
    fireEvent.press(getByText('Reintentar'));

    await waitFor(() => expect(queryByText(/No se pudo abrir el texto de la Biblia/)).toBeNull());
  });

  test('shows no error when the text loads', async () => {
    loadBible.mockResolvedValueOnce(undefined);

    const { queryByText } = await render(<RootLayout />);

    await waitFor(() => expect(loadBible).toHaveBeenCalled());
    expect(queryByText(/No se pudo abrir el texto de la Biblia/)).toBeNull();
  });
});
