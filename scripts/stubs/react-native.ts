/**
 * Test stub for react-native: the real package is Flow source node can't
 * load. Only what modules on the tested import paths read at load time.
 */
export const Platform = {
  OS: 'ios' as 'ios' | 'android' | 'web',
  select<T>(spec: { ios?: T; android?: T; default?: T }): T | undefined {
    return spec.ios ?? spec.default;
  },
};
