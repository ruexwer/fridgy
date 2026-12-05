import { useEffect, useSyncExternalStore } from 'react';

import { keepPhoto, readLibrary, removePhoto, writeLibrary } from './library-storage';
import type { DetectedIngredient, Recipe } from './scan-api';

// Сохранённые рецепты и история сканов. Лежат на устройстве, поэтому работают без входа в аккаунт
export type SavedRecipe = { savedAt: number; recipe: Recipe };

export type HistoryEntry = {
  id: string;
  createdAt: number;
  photo: string | null;
  ingredients: DetectedIngredient[];
  recipes: Recipe[];
};

type Library = {
  ready: boolean;
  error: string | null;
  saved: SavedRecipe[];
  history: HistoryEntry[];
};

const HISTORY_LIMIT = 20;

let state: Library = { ready: false, error: null, saved: [], history: [] };
let loading: Promise<void> | null = null;
let writing: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

function emit(next: Partial<Library>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function load() {
  loading ??= (async () => {
    try {
      const json = await readLibrary();
      const data = json ? (JSON.parse(json) as Partial<Library>) : {};
      emit({ ready: true, error: null, saved: data.saved ?? [], history: data.history ?? [] });
    } catch (error) {
      console.warn('Не удалось прочитать сохранения', error);
      // Не отмечаем как готовое: иначе следующая запись затрёт файл пустым списком
      loading = null;
      emit({ error: 'Не удалось прочитать сохранения.' });
    }
  })();
  return loading;
}

async function update(change: (current: Library) => Partial<Library>) {
  await load();
  if (!state.ready) return;
  emit(change(state));
  const json = JSON.stringify({ saved: state.saved, history: state.history });
  // Записи идут по очереди, чтобы старая не перезаписала новую
  writing = writing
    .then(() => writeLibrary(json))
    .then(() => emit({ error: null }))
    .catch((error) => {
      console.warn('Не удалось записать сохранения', error);
      emit({ error: 'Не удалось сохранить изменения на устройстве.' });
    });
  await writing;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const snapshot = () => state;

export function useLibrary() {
  useEffect(() => {
    void load();
  }, []);
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function recipeKey(recipe: Recipe) {
  return recipe.title.trim().toLowerCase();
}

export function toggleSaved(recipe: Recipe) {
  const key = recipeKey(recipe);
  return update(({ saved }) => ({
    saved: saved.some((item) => recipeKey(item.recipe) === key)
      ? saved.filter((item) => recipeKey(item.recipe) !== key)
      : [{ savedAt: Date.now(), recipe }, ...saved],
  }));
}

export async function addHistory(
  id: string,
  photoSource: string,
  ingredients: DetectedIngredient[],
  recipes: Recipe[],
) {
  const createdAt = Date.now();
  const photo = await keepPhoto(photoSource, id);
  await update(({ history }) => {
    const next = [{ id, createdAt, photo, ingredients, recipes }, ...history];
    next.slice(HISTORY_LIMIT).forEach((entry) => entry.photo && removePhoto(entry.photo));
    return { history: next.slice(0, HISTORY_LIMIT) };
  });
}

export function setHistoryRecipes(id: string, recipes: Recipe[]) {
  return update(({ history }) => ({
    history: history.map((entry) => (entry.id === id ? { ...entry, recipes } : entry)),
  }));
}

export function removeHistory(id: string) {
  return update(({ history }) => {
    const photo = history.find((entry) => entry.id === id)?.photo;
    if (photo) removePhoto(photo);
    return { history: history.filter((entry) => entry.id !== id) };
  });
}

export function clearHistory() {
  return update(({ history }) => {
    history.forEach((entry) => entry.photo && removePhoto(entry.photo));
    return { history: [] };
  });
}
