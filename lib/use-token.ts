import { useCSSVariable } from 'uniwind';

const FALLBACK = '#59656f';

/**
 * Resolved colour of a design token (`--color-*`) for the active theme.
 * Needed where a prop wants a raw string, such as an icon `color`.
 */
export function useToken(name: string): string {
  const value = useCSSVariable(`--color-${name}`);

  return typeof value === 'string' ? value : FALLBACK;
}
