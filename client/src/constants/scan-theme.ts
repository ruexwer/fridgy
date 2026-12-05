import { useColorScheme } from 'react-native';

// Цвета из макета Figma (Section / Цвета и кадры Scan, Loading, Answers)
const light = {
  isDark: false,
  background: '#F5FAFD',
  surface: '#FFFFFF',
  accentSurface: '#EAF7FD',
  text: '#0A141A',
  textSecondary: '#546871',
  border: '#E3EEF5',
  track: '#CFE3F0',
  chip: '#EDF2F5',
  tabIdle: '#546871',
  danger: '#C33D4D',
  success: '#27A26A',
};

const dark: typeof light = {
  isDark: true,
  background: '#1B1B1B',
  surface: '#2A2A2A',
  accentSurface: '#002F52',
  text: '#F6FAFC',
  textSecondary: '#B5C5CE',
  border: '#555555',
  track: '#E6F1F8',
  chip: '#2A2A2A',
  tabIdle: '#8A9499',
  danger: '#F0717D',
  success: '#43C989',
};

export const ScanColors = {
  primary: '#1479C9',
  primaryBright: '#2287E0',
  accent: '#168CE1',
};

export const ScanFonts = {
  regular: 'Manrope_400Regular',
  semiBold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
};

export type ScanTheme = typeof light;

export function useScanTheme(): ScanTheme {
  return useColorScheme() === 'dark' ? dark : light;
}
