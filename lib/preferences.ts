import AsyncStorage from '@react-native-async-storage/async-storage';
import { Uniwind } from 'uniwind';

export type ThemeChoice = 'system' | 'light' | 'dark';
export type TextSize = 'small' | 'normal' | 'large';

export type Preferences = { theme: ThemeChoice; textSize: TextSize };

export const READING_SCALE: Record<TextSize, { fontSize: number; lineHeight: number }> = {
  small: { fontSize: 16, lineHeight: 27 },
  normal: { fontSize: 18, lineHeight: 31 },
  large: { fontSize: 21, lineHeight: 35 },
};

const KEY = 'preferences';
const THEMES: ThemeChoice[] = ['system', 'light', 'dark'];
const SIZES: TextSize[] = ['small', 'normal', 'large'];

export const DEFAULT_PREFERENCES: Preferences = { theme: 'system', textSize: 'normal' };

function isValid(value: unknown): value is Preferences {
  if (typeof value !== 'object' || value === null) return false;

  const { theme, textSize } = value as Preferences;

  return THEMES.includes(theme) && SIZES.includes(textSize);
}

export function applyTheme(theme: ThemeChoice): void {
  Uniwind.setTheme(theme);
}

export async function getPreferences(): Promise<Preferences> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFERENCES;

    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function savePreferences(preferences: Preferences): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(preferences));
}
