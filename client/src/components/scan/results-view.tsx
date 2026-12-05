import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScanFonts, useScanTheme } from '@/constants/scan-theme';
import { capitalize, recipeEmoji, recipeMeta } from '@/lib/format';
import type { DetectedIngredient, Recipe } from '@/lib/scan-api';

import { AiCard, Header, PrimaryButton, RoundButton } from './parts';

export function ResultsView({
  ingredients,
  recipes,
  loadingMore,
  error,
  bottomInset,
  onBack,
  onOpen,
  onMore,
}: {
  ingredients: DetectedIngredient[];
  recipes: Recipe[];
  loadingMore: boolean;
  error: string | null;
  bottomInset: number;
  onBack: () => void;
  onOpen: (recipe: Recipe) => void;
  onMore: () => void;
}) {
  const theme = useScanTheme();
  const names = [...new Set(ingredients.map((item) => capitalize(item.name)))].join(', ');

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}>
      <Header />
      <View style={styles.titleRow}>
        <RoundButton icon="arrow-back" label="Назад к сканеру" onPress={onBack} />
        <Text style={[styles.title, { color: theme.text }]}>Подобранные рецепты</Text>
      </View>

      <AiCard label="AI-помощник:">
        <Text style={[styles.found, { color: theme.text }]}>Найдено: {names}</Text>
      </AiCard>

      <Text style={[styles.title, { color: theme.text }]}>Что можно приготовить:</Text>
      <View style={styles.grid}>
        {recipes.map((recipe, index) => (
          <Pressable
            key={`${recipe.title}-${index}`}
            onPress={() => onOpen(recipe)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.card, { backgroundColor: theme.surface }, pressed && styles.pressed]}
          >
            <Text style={styles.emoji}>{recipeEmoji(recipe)}</Text>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{recipe.title}</Text>
            <Text style={[styles.meta, { color: theme.textSecondary }]}>{recipeMeta(recipe)}</Text>
          </Pressable>
        ))}
      </View>

      {recipes.length === 0 && (
        <Text style={[styles.meta, { color: theme.textSecondary }]}>
          Из этих продуктов пока ничего не нашлось.
        </Text>
      )}
      {error && (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={18} color={theme.danger} />
          <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>
        </View>
      )}
      <PrimaryButton
        title={loadingMore ? 'Подбираем ещё…' : 'Показать ещё рецепты'}
        busy={loadingMore}
        onPress={onMore}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: 18 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { flexShrink: 1, fontFamily: ScanFonts.semiBold, fontSize: 19 },
  found: { fontFamily: ScanFonts.semiBold, fontSize: 16, lineHeight: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  card: { width: '48%', minHeight: 178, borderRadius: 18, padding: 16, gap: 10 },
  emoji: { fontSize: 32 },
  cardTitle: { fontFamily: ScanFonts.semiBold, fontSize: 15, lineHeight: 20 },
  meta: { fontFamily: ScanFonts.regular, fontSize: 11 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  error: { flexShrink: 1, fontFamily: ScanFonts.regular, fontSize: 13 },
  pressed: { opacity: 0.7 },
});
