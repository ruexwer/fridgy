import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScanColors, ScanFonts, useScanTheme } from '@/constants/scan-theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function Header({ right }: { right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <Image style={styles.logo} resizeMode="contain" source={require('../../../assets/img/logo.png')} />
      {right}
    </View>
  );
}

export function RoundButton({
  icon,
  label,
  active,
  onPress,
}: {
  icon: IconName;
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  const theme = useScanTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.round,
        {
          backgroundColor: active ? ScanColors.accent : theme.surface,
          borderColor: theme.isDark ? theme.border : theme.surface,
        },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={20} color={active ? '#FFFFFF' : theme.text} />
    </Pressable>
  );
}

export function AiCard({ label = 'AI-помощник', children }: { label?: string; children: ReactNode }) {
  const theme = useScanTheme();
  return (
    <View style={[styles.aiCard, { backgroundColor: theme.accentSurface }]}>
      <View style={styles.aiLabelRow}>
        <Ionicons name="sparkles-outline" size={16} color={ScanColors.accent} />
        <Text style={styles.aiLabel}>{label}</Text>
      </View>
      {children}
    </View>
  );
}

export function PrimaryButton({
  title,
  icon,
  busy,
  disabled,
  onPress,
}: {
  title: string;
  icon?: IconName;
  busy?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.primary,
        busy && styles.primaryBusy,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {busy ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        icon && <Ionicons name={icon} size={22} color="#FFFFFF" />
      )}
      <Text style={styles.primaryText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: { width: 65, height: 52 },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiCard: { borderRadius: 22, padding: 18, gap: 9 },
  aiLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  aiLabel: { fontFamily: ScanFonts.semiBold, fontSize: 12, color: ScanColors.accent },
  primary: {
    height: 56,
    borderRadius: 16,
    backgroundColor: ScanColors.primary,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBusy: { backgroundColor: ScanColors.primaryBright },
  primaryText: { fontFamily: ScanFonts.semiBold, fontSize: 15, color: '#FFFFFF' },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
});
