import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScanColors, ScanFonts, useScanTheme } from '@/constants/scan-theme';
import { confirm } from '@/lib/confirm';
import { capitalize, formatDate, ingredientNames } from '@/lib/format';
import { clearHistory, removeHistory, type HistoryEntry } from '@/lib/library';
import { photoUri } from '@/lib/library-storage';

export function HistoryList({ history, onOpen }: { history: HistoryEntry[]; onOpen: (id: string) => void }) {
  const theme = useScanTheme();
  return (
    <View style={styles.list}>
      {history.map((entry) => (
        <View key={entry.id} style={[styles.row, { backgroundColor: theme.surface }]}>
          <Pressable
            onPress={() => onOpen(entry.id)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.open, pressed && styles.pressed]}
          >
            {entry.photo ? (
              <Image source={{ uri: photoUri(entry.photo) }} style={styles.photo} contentFit="cover" />
            ) : (
              <View style={[styles.photo, styles.noPhoto, { backgroundColor: theme.accentSurface }]}>
                <Ionicons name="scan-outline" size={24} color={ScanColors.accent} />
              </View>
            )}
            <View style={styles.info}>
              <Text style={[styles.date, { color: theme.textSecondary }]}>{formatDate(entry.createdAt)}</Text>
              <Text style={[styles.names, { color: theme.text }]} numberOfLines={2}>
                {capitalize(ingredientNames(entry.ingredients))}
              </Text>
              <Text style={[styles.date, { color: theme.textSecondary }]}>Рецептов: {entry.recipes.length}</Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => confirm('Удалить запись?', 'Фото и рецепты этого скана исчезнут из истории.', 'Удалить', () => void removeHistory(entry.id))}
            accessibilityRole="button"
            accessibilityLabel="Удалить из истории"
            hitSlop={8}
            style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
          >
            <Ionicons name="trash-outline" size={20} color={theme.textSecondary} />
          </Pressable>
        </View>
      ))}
      <Pressable
        onPress={() => confirm('Очистить историю?', 'Все прошлые сканы будут удалены. Сохранённые рецепты останутся.', 'Очистить', () => void clearHistory())}
        accessibilityRole="button"
        style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
      >
        <Text style={[styles.clearText, { color: theme.danger }]}>Очистить историю</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: 18 },
  open: { flex: 1, flexDirection: 'row', gap: 14, padding: 12 },
  photo: { width: 68, height: 68, borderRadius: 14 },
  noPhoto: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, justifyContent: 'center', gap: 4 },
  date: { fontFamily: ScanFonts.regular, fontSize: 11 },
  names: { fontFamily: ScanFonts.semiBold, fontSize: 13, lineHeight: 18 },
  remove: { padding: 14 },
  clear: { alignItems: 'center', padding: 12 },
  clearText: { fontFamily: ScanFonts.semiBold, fontSize: 13 },
  pressed: { opacity: 0.7 },
});
