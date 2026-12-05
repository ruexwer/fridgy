import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnalyzingView } from '@/components/scan/analyzing-view';
import { CaptureView } from '@/components/scan/capture-view';
import { RecipeView } from '@/components/scan/recipe-view';
import { ResultsView } from '@/components/scan/results-view';
import { useScanTheme } from '@/constants/scan-theme';
import { useTabBar } from '@/hooks/use-tab-bar';
import { addHistory, setHistoryRecipes } from '@/lib/library';
import { preparePhoto, type Photo } from '@/lib/prepare-photo';
import { moreRecipes, scanPhoto, type DetectedIngredient, type Recipe } from '@/lib/scan-api';

type Step =
  | { name: 'capture' }
  | { name: 'analyzing'; photo: Photo; found: DetectedIngredient[] | null }
  | { name: 'results'; historyId: string; ingredients: DetectedIngredient[]; recipes: Recipe[]; open: Recipe | null };

// Сколько показываем рамки найденных продуктов перед переходом к рецептам
const REVEAL_MS = 1800;

export default function ScanScreen() {
  const theme = useScanTheme();
  const { space } = useTabBar();
  const [step, setStep] = useState<Step>({ name: 'capture' });
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [focused, setFocused] = useState(false);
  // Номер текущего сканирования: ответы от отменённых запросов игнорируем
  const run = useRef(0);
  const request = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    run.current += 1;
    request.current?.abort();
    setError(null);
    setLoadingMore(false);
    setStep({ name: 'capture' });
  }, []);

  useEffect(() => () => request.current?.abort(), []);

  const analyze = async (original: Photo) => {
    const current = ++run.current;
    const controller = new AbortController();
    request.current = controller;
    setError(null);
    setStep({ name: 'analyzing', photo: original, found: null });

    try {
      const photo = await preparePhoto(original);
      if (current !== run.current) return;
      // Показываем уже обработанный снимок сразу: пока ИИ думает, он успеет загрузиться,
      // и в момент появления рамок картинка не моргнёт
      setStep({ name: 'analyzing', photo, found: null });
      const result = await scanPhoto(photo.base64, controller.signal);
      if (current !== run.current) return;

      if (!result.containsFood || result.ingredients.length === 0) {
        setError('Не нашёл продуктов на фото. Попробуй снять поближе.');
        setStep({ name: 'capture' });
        return;
      }
      setStep({ name: 'analyzing', photo, found: result.ingredients });
      const historyId = `${Date.now()}-${current}`;
      void addHistory(historyId, photo.uri, result.ingredients, result.recipes);
      await new Promise((resolve) => setTimeout(resolve, REVEAL_MS));
      if (current !== run.current) return;
      setStep({ name: 'results', historyId, ingredients: result.ingredients, recipes: result.recipes, open: null });
    } catch (reason) {
      if (current !== run.current) return;
      setError(reason instanceof Error ? reason.message : 'Что-то пошло не так.');
      setStep({ name: 'capture' });
    }
  };

  const loadMore = async () => {
    if (step.name !== 'results') return;
    const current = run.current;
    setLoadingMore(true);
    setError(null);
    try {
      const { recipes } = await moreRecipes(
        step.ingredients.map((item) => item.name),
        step.recipes.map((recipe) => recipe.title),
      );
      if (current !== run.current) return;
      const all = [...step.recipes, ...recipes];
      void setHistoryRecipes(step.historyId, all);
      setStep((value) => (value.name === 'results' ? { ...value, recipes: all } : value));
    } catch (reason) {
      if (current !== run.current) return;
      setError(reason instanceof Error ? reason.message : 'Что-то пошло не так.');
    } finally {
      if (current === run.current) setLoadingMore(false);
    }
  };

  const closeRecipe = useCallback(
    () => setStep((value) => (value.name === 'results' ? { ...value, open: null } : value)),
    [],
  );

  // Камера работает только пока экран открыт; системная «назад» сначала шагает внутри сканера
  const stepName = step.name;
  const recipeOpen = step.name === 'results' && step.open !== null;
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        if (recipeOpen) closeRecipe();
        else if (stepName !== 'capture') cancel();
        else return false;
        return true;
      });
      return () => {
        setFocused(false);
        subscription.remove();
      };
    }, [stepName, recipeOpen, cancel, closeRecipe]),
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <View style={[styles.content, step.name !== 'results' && [styles.fixed, { paddingBottom: space }]]}>
        {step.name === 'capture' && (
          <CaptureView cameraActive={focused} error={error} onPhoto={analyze} />
        )}
        {step.name === 'analyzing' && (
          <AnalyzingView photo={step.photo} found={step.found} onCancel={cancel} />
        )}
        {step.name === 'results' &&
          (step.open ? (
            <RecipeView recipe={step.open} bottomInset={space} onBack={closeRecipe} />
          ) : (
            <ResultsView
              ingredients={step.ingredients}
              recipes={step.recipes}
              loadingMore={loadingMore}
              error={error}
              bottomInset={space}
              onBack={cancel}
              onOpen={(open) => setStep({ ...step, open })}
              onMore={loadMore}
            />
          ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
  fixed: { gap: 16 },
});
