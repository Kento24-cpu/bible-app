import { router } from 'expo-router';

import { goBack } from '../lib/back';

describe('goBack', () => {
  test('returns to the previous screen when there is one', () => {
    const back = jest.spyOn(router, 'back').mockImplementation(() => {});
    const replace = jest.spyOn(router, 'replace').mockImplementation(() => {});
    const canGoBack = jest.spyOn(router, 'canGoBack').mockReturnValue(true);

    goBack();

    expect(back).toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    canGoBack.mockRestore();
    back.mockRestore();
    replace.mockRestore();
  });

  test('falls back to the book list when a deep link opened the screen', () => {
    const back = jest.spyOn(router, 'back').mockImplementation(() => {});
    const replace = jest.spyOn(router, 'replace').mockImplementation(() => {});
    const canGoBack = jest.spyOn(router, 'canGoBack').mockReturnValue(false);

    goBack();

    expect(back).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith('/');
    canGoBack.mockRestore();
    back.mockRestore();
    replace.mockRestore();
  });
});
