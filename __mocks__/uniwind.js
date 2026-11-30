// Jest cannot load uniwind's ESM source; tests never exercise real theming.
module.exports = {
  Uniwind: { setTheme: () => {}, currentTheme: 'light', hasAdaptiveThemes: true },
  useUniwind: () => ({ theme: 'light', hasAdaptiveThemes: true }),
  useCSSVariable: () => undefined,
  useResolveClassNames: () => ({}),
};
