import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

import type { Recipe } from '@/api/recipes.types';
import { useAuth } from '@/context/auth-context';

// Последние показанные рецепты: экран результатов кладёт их сюда, экран рецепта читает по id
type RecipesContextValue = {
  recipes: Recipe[];
  setRecipes: (recipes: Recipe[]) => void;
};

const RecipesContext = createContext<RecipesContextValue | null>(null);

export function RecipesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  // Рецепты помечены id пользователя, который их получил: после выхода или смены аккаунта
  // чужие результаты не показываются
  const [stored, setStored] = useState<{ userId: string | null; recipes: Recipe[] }>({
    userId: null,
    recipes: [],
  });
  const recipes = stored.userId === userId ? stored.recipes : [];
  const setRecipes = useCallback(
    (next: Recipe[]) => setStored({ userId, recipes: next }),
    [userId],
  );

  return (
    <RecipesContext.Provider value={{ recipes, setRecipes }}>
      {children}
    </RecipesContext.Provider>
  );
}

export function useRecipes() {
  const context = useContext(RecipesContext);
  if (!context) throw new Error('useRecipes must be used inside RecipesProvider');
  return context;
}
