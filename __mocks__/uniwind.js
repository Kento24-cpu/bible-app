// Jest cannot load uniwind's ESM source; tests never exercise real theming.
module.exports = {
  Uniwind: { setTheme: () => {} },
  useCSSVariable: () => undefined,
  useUniwind: () => ({ theme: 'light', hasAdaptiveThemes: false }),
};
