import type { DetectedIngredient, Recipe } from './scan-api';

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function recipeMeta(recipe: Recipe) {
  const time = `${recipe.prepTimeMinutes + recipe.cookTimeMinutes} мин`;
  return recipe.calories === null ? time : `${time} · ${recipe.calories} ккал`;
}

export function greeting(hour: number) {
  if (hour >= 5 && hour < 12) return 'Доброе утро';
  if (hour >= 12 && hour < 18) return 'Добрый день';
  if (hour >= 18 && hour < 23) return 'Добрый вечер';
  return 'Доброй ночи';
}

export function ingredientNames(ingredients: DetectedIngredient[]) {
  return [...new Set(ingredients.map((item) => item.name))].join(', ');
}

const MONTHS = ['янв.', 'фев.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сен.', 'окт.', 'ноя.', 'дек.'];

export function formatDate(time: number) {
  const date = new Date(time);
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${MONTHS[date.getMonth()]}, ${date.getHours()}:${minutes}`;
}

const EMOJI: [RegExp, string][] = [
  [/овсян|каш/i, '🥣'],
  [/боул/i, '🥑'],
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
