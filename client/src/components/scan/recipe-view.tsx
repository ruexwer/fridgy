import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScanColors, ScanFonts, useScanTheme } from '@/constants/scan-theme';
import { capitalize, recipeEmoji, recipeMeta } from '@/lib/format';
import { recipeKey, toggleSaved, useLibrary } from '@/lib/library';
import type { Recipe } from '@/lib/scan-api';

import { Header, RoundButton } from './parts';

export function RecipeView({
  recipe,
  bottomInset,
  onBack,
}: {
  recipe: Recipe;
  bottomInset: number;
  onBack: () => void;
}) {
  const theme = useScanTheme();
  const { saved, error } = useLibrary();
  const isSaved = saved.some((item) => recipeKey(item.recipe) === recipeKey(recipe));

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}>
      <Header
        right={
          <RoundButton
            icon={isSaved ? 'heart' : 'heart-outline'}
            label={isSaved ? 'Убрать из сохранённых' : 'Сохранить рецепт'}
            active={isSaved}
            onPress={() => void toggleSaved(recipe)}
          />
        }
      />
      {error && <Text style={[styles.text, { color: theme.danger }]}>{error}</Text>}
      <View style={styles.titleRow}>
        <RoundButton icon="arrow-back" label="Назад к рецептам" onPress={onBack} />
        <Text style={[styles.title, { color: theme.text }]}>
          {recipeEmoji(recipe)} {recipe.title}
        </Text>
      </View>
      <Text style={[styles.text, { color: theme.textSecondary }]}>
        {recipeMeta(recipe)} · порций: {recipe.servings}
      </Text>
      <Text style={[styles.text, { color: theme.text }]}>{recipe.description}</Text>

      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.heading, { color: theme.text }]}>Ингредиенты</Text>
        {recipe.ingredients.map((item, index) => (
          <View key={index} style={styles.row}>
            <Ionicons
              name={item.isAvailable === null ? 'ellipse-outline' : item.isAvailable ? 'checkmark-circle' : 'cart-outline'}
              size={18}
              color={item.isAvailable ? theme.success : theme.textSecondary}
            />
            <Text style={[styles.text, styles.grow, { color: theme.text }]}>
              {capitalize(item.name)}
              {item.quantity !== null && ` — ${item.quantity} ${unitLabel(item.unit)}`}
              {item.isAvailable === false && ' (докупить)'}
            </Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.heading, { color: theme.text }]}>Приготовление</Text>
        {recipe.instructions.map((step, index) => (
          <View key={index} style={styles.row}>
            <Text style={styles.step}>{index + 1}</Text>
            <Text style={[styles.text, styles.grow, { color: theme.text }]}>{step}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function unitLabel(unit: string | null) {
  if (unit === 'pcs') return 'шт.';
  if (unit === 'g') return 'г';
  if (unit === 'ml') return 'мл';
  if (unit === 'tbsp') return 'ст. л.';
  if (unit === 'tsp') return 'ч. л.';
  return unit ?? '';
}

const styles = StyleSheet.create({
  content: { gap: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { flex: 1, fontFamily: ScanFonts.bold, fontSize: 19 },
  card: { borderRadius: 18, padding: 16, gap: 12 },
  heading: { fontFamily: ScanFonts.semiBold, fontSize: 16 },
  row: { flexDirection: 'row', gap: 10 },
  grow: { flex: 1 },
  text: { fontFamily: ScanFonts.regular, fontSize: 14, lineHeight: 20 },
  step: { width: 18, fontFamily: ScanFonts.bold, fontSize: 14, lineHeight: 20, color: ScanColors.accent },
});
