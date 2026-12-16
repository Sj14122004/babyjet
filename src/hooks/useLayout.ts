import { createContext, useContext } from 'react';
import { useWindowDimensions } from 'react-native';
import { WIDE } from '@/theme';

/** Space the floating tab bar covers at the bottom of a screen. Zero outside the tabs and on wide screens. */
export const TabSpaceContext = createContext(0);

export function useLayout() {
  const { width } = useWindowDimensions();
  const tabSpace = useContext(TabSpaceContext);
  return {
    wide: width >= WIDE,
    /** Columns for a product grid. */
    columns: width >= 1100 ? 4 : width >= 640 ? 3 : 2,
    tabSpace,
  };
}
