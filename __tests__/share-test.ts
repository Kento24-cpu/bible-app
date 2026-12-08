import { shareMessage } from '../lib/share';

describe('share message', () => {
  test('carries the reference, the text and the translation', () => {
    const message = shareMessage({ bookIndex: 42, chapter: 3, verse: 16 });

    expect(message).toContain('Juan 3:16');
    expect(message).toContain('de tal manera amó Dios al mundo');
    expect(message).toContain('Reina-Valera 1909');
  });
});
