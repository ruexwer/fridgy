import { Pressable, StyleSheet, Text } from 'react-native';

import { ScanColors, ScanFonts, useScanTheme } from '@/constants/scan-theme';

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useScanTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: active ? ScanColors.primary : theme.chip },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, { color: active ? '#FFFFFF' : theme.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { flex: 1, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: ScanFonts.semiBold, fontSize: 12 },
  pressed: { opacity: 0.7 },
});
