import type { Recipe } from '@/lib/scan-api';

// Быстрые идеи на главной: готовый набор, доступен без сканирования и без сервера
type Draft = {
  title: string;
  description: string;
  prep: number;
  cook: number;
  calories: number;
  vegan?: boolean;
  ingredients: string[];
  steps: string[];
};

function idea({ prep, cook, vegan, ingredients, steps, ...rest }: Draft): Recipe {
  return {
    ...rest,
    prepTimeMinutes: prep,
    cookTimeMinutes: cook,
    servings: 2,
    difficulty: 'easy',
    cuisine: null,
    tags: vegan ? ['vegan'] : [],
    instructions: steps,
    // isAvailable: null — мы не знаем, что есть в холодильнике
    ingredients: ingredients.map((name) => ({ name, quantity: null, unit: null, note: null, isAvailable: null })),
  };
}

export const IDEAS: Recipe[] = [
  idea({
    title: 'Паста с овощами',
    description: 'Лёгкий ужин из пасты и сезонных овощей.',
    prep: 5,
    cook: 10,
    calories: 420,
    vegan: true,
    ingredients: ['паста — 160 г', 'кабачок — 1 шт.', 'помидоры черри — 200 г', 'чеснок — 2 зубчика', 'оливковое масло — 2 ст. л.'],
    steps: ['Отвари пасту в подсоленной воде.', 'Обжарь чеснок и кабачок на масле 5 минут, добавь помидоры.', 'Смешай пасту с овощами и ложкой воды от варки.'],
  }),
  idea({
    title: 'Греческий салат',
    description: 'Свежий салат с фетой и оливками.',
    prep: 20,
    cook: 0,
    calories: 380,
    ingredients: ['огурцы — 2 шт.', 'помидоры — 3 шт.', 'фета — 150 г', 'оливки — 60 г', 'красный лук — ½ шт.', 'оливковое масло — 2 ст. л.'],
    steps: ['Крупно нарежь овощи, лук — полукольцами.', 'Добавь оливки и кубики феты.', 'Заправь маслом, посоли и посыпь орегано.'],
  }),
  idea({
    title: 'Омлет с зеленью',
    description: 'Пышный омлет на завтрак.',
    prep: 5,
    cook: 7,
    calories: 310,
    ingredients: ['яйца — 4 шт.', 'молоко — 80 мл', 'зелень — пучок', 'сливочное масло — 10 г'],
    steps: ['Взбей яйца с молоком и солью.', 'Вылей на разогретую с маслом сковороду.', 'Посыпь зеленью и готовь под крышкой 5–7 минут.'],
  }),
  idea({
    title: 'Овсянка с бананом',
    description: 'Сытная каша с орехами на растительном молоке.',
    prep: 3,
    cook: 7,
    calories: 390,
    vegan: true,
    ingredients: ['овсяные хлопья — 100 г', 'растительное молоко — 400 мл', 'банан — 1 шт.', 'орехи — 30 г'],
    steps: ['Доведи молоко до кипения и всыпь хлопья.', 'Вари 5–7 минут, помешивая.', 'Добавь кружочки банана и орехи.'],
  }),
  idea({
    title: 'Боул с нутом и авокадо',
    description: 'Миска с нутом, овощами и авокадо без варки.',
    prep: 15,
    cook: 0,
    calories: 480,
    vegan: true,
    ingredients: ['консервированный нут — 240 г', 'авокадо — 1 шт.', 'огурец — 1 шт.', 'листья салата — 80 г', 'лимон — ½ шт.'],
    steps: ['Промой нут и обсуши.', 'Нарежь авокадо и огурец.', 'Разложи всё по мискам, полей лимонным соком и посоли.'],
  }),
  idea({
    title: 'Тыквенный крем-суп',
    description: 'Нежный согревающий суп.',
    prep: 10,
    cook: 25,
    calories: 240,
    vegan: true,
    ingredients: ['тыква — 500 г', 'морковь — 1 шт.', 'лук — 1 шт.', 'кокосовое молоко — 150 мл'],
    steps: ['Нарежь овощи и обжарь лук.', 'Залей водой и вари 20 минут до мягкости.', 'Пробей блендером и влей кокосовое молоко.'],
  }),
  idea({
    title: 'Курица с рисом и овощами',
    description: 'Полноценный обед на одной сковороде.',
    prep: 10,
    cook: 30,
    calories: 560,
    ingredients: ['куриное филе — 300 г', 'рис — 150 г', 'болгарский перец — 1 шт.', 'морковь — 1 шт.'],
    steps: ['Обжарь кусочки курицы до румяности.', 'Добавь овощи и рис, залей водой на палец выше.', 'Туши под крышкой 20 минут.'],
  }),
];

export const IDEA_FILTERS = [
  { id: 'quick', label: 'До 20 мин', match: (r: Recipe) => r.prepTimeMinutes + r.cookTimeMinutes <= 20 },
  { id: 'light', label: '≤ 500 ккал', match: (r: Recipe) => r.calories !== null && r.calories <= 500 },
  { id: 'vegan', label: 'Веган', match: (r: Recipe) => r.tags.includes('vegan') },
] as const;
