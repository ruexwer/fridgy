import type { Recipe } from './scan-api';

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function recipeMeta(recipe: Recipe) {
  const time = `${recipe.prepTimeMinutes + recipe.cookTimeMinutes} мин`;
  return recipe.calories === null ? time : `${time} · ${recipe.calories} ккал`;
}

const EMOJI: [RegExp, string][] = [
  [/омлет|яичниц|шакшук/i, '🍳'],
  [/салат/i, '🥗'],
  [/суп|борщ|бульон/i, '🍲'],
  [/паста|спагетти|макарон|лапш/i, '🍝'],
  [/сэндвич|бутерброд|тост/i, '🥪'],
  [/пицц/i, '🍕'],
  [/блин|олад|сырник/i, '🥞'],
  [/запеч|запек|гратен/i, '🧀'],
  [/смузи|коктейл|напит/i, '🥤'],
  [/рис|плов|ризотто/i, '🍚'],
  [/куриц|куриный|мяс|говяд|свинин/i, '🍗'],
  [/рыб|лосос|тунец/i, '🐟'],
];

export function recipeEmoji(recipe: Recipe) {
  return EMOJI.find(([pattern]) => pattern.test(recipe.title))?.[1] ?? '🍽️';
}
