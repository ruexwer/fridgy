import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScanFonts, useScanTheme } from '@/constants/scan-theme';
import { capitalize, ingredientNames } from '@/lib/format';
import type { DetectedIngredient, Recipe } from '@/lib/scan-api';

import { RecipeGrid } from '../recipe-grid';
import { AiCard, Header, PrimaryButton, RoundButton } from './parts';

export function ResultsView({
  ingredients,
  recipes,
  loadingMore = false,
  error = null,
  bottomInset,
  backLabel = 'Назад к сканеру',
  onBack,
  onOpen,
  onMore,
}: {
  ingredients: DetectedIngredient[];
  recipes: Recipe[];
  loadingMore?: boolean;
  error?: string | null;
  bottomInset: number;
  backLabel?: string;
  onBack: () => void;
  onOpen: (recipe: Recipe) => void;
  /** Без обработчика кнопки «ещё» нет — например, в истории */
  onMore?: () => void;
}) {
  const theme = useScanTheme();
  const names = capitalize(ingredientNames(ingredients));

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}>
      <Header />
      <View style={styles.titleRow}>
        <RoundButton icon="arrow-back" label={backLabel} onPress={onBack} />
        <Text style={[styles.title, { color: theme.text }]}>Подобранные рецепты</Text>
      </View>

      <AiCard label="AI-помощник:">
        <Text style={[styles.found, { color: theme.text }]}>Найдено: {names}</Text>
      </AiCard>

      <Text style={[styles.title, { color: theme.text }]}>Что можно приготовить:</Text>
      <RecipeGrid recipes={recipes} onOpen={onOpen} />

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
      {onMore && (
        <PrimaryButton
          title={loadingMore ? 'Подбираем ещё…' : 'Показать ещё рецепты'}
          busy={loadingMore}
          onPress={onMore}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: 18 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { flexShrink: 1, fontFamily: ScanFonts.semiBold, fontSize: 19 },
  found: { fontFamily: ScanFonts.semiBold, fontSize: 16, lineHeight: 22 },
  meta: { fontFamily: ScanFonts.regular, fontSize: 11 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  error: { flexShrink: 1, fontFamily: ScanFonts.regular, fontSize: 13 },
});
