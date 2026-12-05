import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Chip } from '@/components/chip';
import { HistoryList } from '@/components/history-list';
import { RecipeGrid } from '@/components/recipe-grid';
import { Header, PrimaryButton } from '@/components/scan/parts';
import { RecipeView } from '@/components/scan/recipe-view';
import { ResultsView } from '@/components/scan/results-view';
import { ScanColors, ScanFonts, useScanTheme } from '@/constants/scan-theme';
import { useBackHandler } from '@/hooks/use-back-handler';
import { useTabBar } from '@/hooks/use-tab-bar';
import { useLibrary } from '@/lib/library';
import type { Recipe } from '@/lib/scan-api';

export default function SavedScreen() {
  const router = useRouter();
  const theme = useScanTheme();
  const { space } = useTabBar();
  const { ready, error, saved, history } = useLibrary();
  const [tab, setTab] = useState<'saved' | 'history'>('saved');
  const [entryId, setEntryId] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const entry = history.find((item) => item.id === entryId) ?? null;

  // «Назад» шагает по одному уровню: рецепт → скан из истории → список
  const back = useCallback(() => {
    if (recipe) setRecipe(null);
    else setEntryId(null);
  }, [recipe]);
  useBackHandler(recipe || entry ? back : null);

  const empty = tab === 'saved' ? saved.length === 0 : history.length === 0;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {recipe || entry ? (
        <View style={styles.detail}>
          {recipe ? (
            <RecipeView recipe={recipe} bottomInset={space} onBack={back} />
          ) : (
            entry && (
              <ResultsView
                ingredients={entry.ingredients}
                recipes={entry.recipes}
                bottomInset={space}
                backLabel="Назад к истории"
                onBack={back}
                onOpen={setRecipe}
              />
            )
          )}
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: space }]}>
          <Header />
          <Text style={[styles.title, { color: theme.text }]}>Сохранённое</Text>
          <View style={styles.tabs}>
            <Chip label={`Рецепты · ${saved.length}`} active={tab === 'saved'} onPress={() => setTab('saved')} />
            <Chip label={`История · ${history.length}`} active={tab === 'history'} onPress={() => setTab('history')} />
          </View>

          {error && <Text style={[styles.text, { color: theme.danger }]}>{error}</Text>}

          {ready && empty && (
            <View style={[styles.empty, { backgroundColor: theme.surface }]}>
              <Ionicons name={tab === 'saved' ? 'heart-outline' : 'time-outline'} size={40} color={ScanColors.accent} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                {tab === 'saved' ? 'Пока нет сохранённых рецептов' : 'История пока пуста'}
              </Text>
              <Text style={[styles.text, { color: theme.textSecondary }]}>
                {tab === 'saved'
                  ? 'Открой рецепт и нажми на сердечко — он появится здесь.'
                  : 'Отсканируй продукты, и результат сохранится здесь.'}
              </Text>
            </View>
          )}
          {ready && empty && (
            <PrimaryButton title="Сканировать продукты" icon="scan-outline" onPress={() => router.push('/scan')} />
          )}

          {tab === 'saved' ? (
            <RecipeGrid recipes={saved.map((item) => item.recipe)} onOpen={setRecipe} />
          ) : (
            history.length > 0 && <HistoryList history={history} onOpen={setEntryId} />
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  detail: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
  content: { paddingHorizontal: 20, paddingTop: 10, gap: 18 },
  title: { fontFamily: ScanFonts.bold, fontSize: 26 },
  tabs: { flexDirection: 'row', gap: 12 },
  empty: { borderRadius: 22, padding: 28, gap: 10, alignItems: 'center' },
  emptyTitle: { fontFamily: ScanFonts.semiBold, fontSize: 16, textAlign: 'center' },
  text: { fontFamily: ScanFonts.regular, fontSize: 13, lineHeight: 19, textAlign: 'center' },
});
