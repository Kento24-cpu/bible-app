module.exports = {
  router: { canGoBack: () => true, push: () => {}, replace: () => {}, back: () => {} },
  useRouter: () => ({ push: () => {}, replace: () => {}, back: () => {} }),
  useLocalSearchParams: () => ({}),
  useFocusEffect: () => {},
  Stack: { Screen: () => null },
  Tabs: { Screen: () => null },
};
