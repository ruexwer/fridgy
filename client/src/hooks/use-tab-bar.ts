import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR_HEIGHT = 63;

/** Положение плавающей панели вкладок и место, которое экран оставляет под неё */
export function useTabBar() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom + 4, 20);
  return { bottom, space: bottom + TAB_BAR_HEIGHT + 16 };
}
