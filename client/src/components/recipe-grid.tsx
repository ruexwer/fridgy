import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScanFonts, useScanTheme } from '@/constants/scan-theme';
import { recipeEmoji, recipeMeta } from '@/lib/format';
import type { Recipe } from '@/lib/scan-api';

export function RecipeGrid({ recipes, onOpen }: { recipes: Recipe[]; onOpen: (recipe: Recipe) => void }) {
  const theme = useScanTheme();
  return (
    <View style={styles.grid}>
      {recipes.map((recipe, index) => (
        <Pressable
          key={`${recipe.title}-${index}`}
          onPress={() => onOpen(recipe)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.card, { backgroundColor: theme.surface }, pressed && styles.pressed]}
        >
          <Text style={styles.emoji}>{recipeEmoji(recipe)}</Text>
          <Text style={[styles.title, { color: theme.text }]}>{recipe.title}</Text>
          <Text style={[styles.meta, { color: theme.textSecondary }]}>{recipeMeta(recipe)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  card: { width: '48%', minHeight: 178, borderRadius: 18, padding: 16, gap: 10 },
  emoji: { fontSize: 32 },
  title: { fontFamily: ScanFonts.semiBold, fontSize: 15, lineHeight: 20 },
  meta: { fontFamily: ScanFonts.regular, fontSize: 11 },
  pressed: { opacity: 0.7 },
});
