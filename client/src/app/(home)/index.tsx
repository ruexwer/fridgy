import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Chip } from '@/components/chip';
import { Header } from '@/components/scan/parts';
import { RecipeView } from '@/components/scan/recipe-view';
import { ScanColors, ScanFonts, useScanTheme } from '@/constants/scan-theme';
import { IDEA_FILTERS, IDEAS } from '@/data/ideas';
import { useBackHandler } from '@/hooks/use-back-handler';
import { useTabBar } from '@/hooks/use-tab-bar';
import { greeting, recipeEmoji, recipeMeta } from '@/lib/format';
import type { Recipe } from '@/lib/scan-api';

type FilterId = (typeof IDEA_FILTERS)[number]['id'];

export default function HomeScreen() {
  const router = useRouter();
  const theme = useScanTheme();
  const { space } = useTabBar();
  const [filter, setFilter] = useState<FilterId | null>('quick');
  const [open, setOpen] = useState<Recipe | null>(null);

  const close = useCallback(() => setOpen(null), []);
  useBackHandler(open ? close : null);

  const selected = IDEA_FILTERS.find((item) => item.id === filter);
  const ideas = selected ? IDEAS.filter(selected.match) : IDEAS;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {open ? (
        <View style={styles.recipe}>
          <RecipeView recipe={open} bottomInset={space} onBack={close} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: space }]}>
          <Header />

          <View style={styles.heading}>
            <Text style={[styles.greeting, { color: theme.textSecondary }]}>{greeting(new Date().getHours())}</Text>
            <Text style={[styles.title, { color: theme.text }]}>Что приготовим сегодня?</Text>
          </View>

          <View style={[styles.banner, { backgroundColor: theme.accentSurface }]}>
            <Text style={styles.bannerLabel}>AI-помощник</Text>
            <Text style={[styles.bannerTitle, { color: theme.text }]}>
              Покажи холодильник -{'\n'}найду ужин за минуту
            </Text>
            <Text style={[styles.bannerText, { color: theme.textSecondary }]}>
              Сфотографируй продукты, и Fridgy предложит простые рецепты из того, что уже есть.
            </Text>
            <Pressable
              onPress={() => router.push('/scan')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            >
              <Text style={styles.buttonText}>Сканировать продукты</Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Под тебя сегодня</Text>
            <View style={styles.filters}>
              {IDEA_FILTERS.map((item) => (
                <Chip
                  key={item.id}
                  label={item.label}
                  active={filter === item.id}
                  // Повторное нажатие снимает фильтр и показывает все идеи
                  onPress={() => setFilter(filter === item.id ? null : item.id)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Быстрые идеи</Text>
            <View style={styles.ideas}>
              {ideas.map((recipe) => (
                <Pressable
                  key={recipe.title}
                  onPress={() => setOpen(recipe)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.idea, { backgroundColor: theme.surface }, pressed && styles.pressed]}
                >
                  <Text style={styles.emoji}>{recipeEmoji(recipe)}</Text>
                  <Text style={[styles.ideaTitle, { color: theme.text }]}>{recipe.title}</Text>
                  <Text style={[styles.ideaMeta, { color: theme.textSecondary }]}>{recipeMeta(recipe)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  recipe: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
  content: { paddingHorizontal: 20, paddingTop: 10, gap: 24 },
  heading: { gap: 8 },
  greeting: { fontFamily: ScanFonts.regular, fontSize: 14 },
  title: { fontFamily: ScanFonts.bold, fontSize: 26, lineHeight: 33 },
  banner: { borderRadius: 24, paddingHorizontal: 28, paddingVertical: 20, gap: 10 },
  bannerLabel: { fontFamily: ScanFonts.semiBold, fontSize: 12, color: ScanColors.accent },
  bannerTitle: { fontFamily: ScanFonts.bold, fontSize: 20, lineHeight: 26 },
  bannerText: { fontFamily: ScanFonts.regular, fontSize: 12, lineHeight: 17 },
  button: {
    height: 40,
    marginTop: 6,
    borderRadius: 12,
    backgroundColor: ScanColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontFamily: ScanFonts.semiBold, fontSize: 13, color: '#FFFFFF' },
  section: { gap: 14 },
  sectionTitle: { fontFamily: ScanFonts.semiBold, fontSize: 16 },
  filters: { flexDirection: 'row', gap: 18 },
  ideas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 16 },
  idea: { width: '47.5%', minHeight: 110, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  emoji: { fontSize: 22 },
  ideaTitle: { fontFamily: ScanFonts.semiBold, fontSize: 13, lineHeight: 18 },
  ideaMeta: { fontFamily: ScanFonts.regular, fontSize: 11 },
  pressed: { opacity: 0.7 },
});
