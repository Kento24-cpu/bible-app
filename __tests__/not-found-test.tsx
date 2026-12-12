import { fireEvent, render } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import NotFoundScreen from '../app/+not-found';

jest.mock('expo-router', () => {
  const replace = jest.fn();

  return { useRouter: () => ({ replace, push: jest.fn(), back: jest.fn() }) };
});

describe('<NotFoundScreen />', () => {
  test('explains the route is unknown and returns to the book list', async () => {
    const { getByText } = await render(<NotFoundScreen />);
    const { replace } = useRouter();

    getByText('No encontramos esta página');
    fireEvent.press(getByText('Volver a los libros'));
    expect(replace).toHaveBeenCalledWith('/');
  });
});
