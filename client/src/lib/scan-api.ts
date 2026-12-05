import Constants from 'expo-constants';

export type Box = { x: number; y: number; width: number; height: number };

export type DetectedIngredient = {
  name: string;
  quantity: number | null;
  unit: string | null;
  confidence: number;
  box: Box | null;
};

export type Recipe = {
  title: string;
  description: string;
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  calories: number | null;
  cuisine: string | null;
  tags: string[];
  ingredients: {
    name: string;
    quantity: number | null;
    unit: string | null;
    note: string | null;
    /** null — неизвестно (готовые идеи без сканирования) */
    isAvailable: boolean | null;
  }[];
};

export type ScanResult = {
  scanId: string | null;
  containsFood: boolean;
  ingredients: DetectedIngredient[];
  recipes: Recipe[];
};

const TIMEOUT_MS = 120_000;

// Адрес из .env, а без него — тот же компьютер, с которого Expo раздаёт приложение
function apiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
  return `http://${host}:3000`;
}

async function post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort);
  const timer = setTimeout(abort, TIMEOUT_MS);

  try {
    let response: Response;
    try {
      response = await fetch(`${apiUrl()}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      throw new Error('Нет связи с сервером. Проверь, что он запущен, и попробуй ещё раз.');
    }
    if (!response.ok) throw new Error(errorMessage(response.status));
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

function errorMessage(status: number): string {
  if (status === 401) return 'Нужно войти в аккаунт, чтобы сканировать продукты.';
  if (status === 413) return 'Фото слишком большое.';
  if (status === 422) return 'ИИ не смог обработать это фото. Попробуй другое.';
  if (status === 429) return 'Слишком много запросов. Попробуй чуть позже.';
  if (status === 503) return 'ИИ сейчас недоступен. Попробуй позже.';
  return 'Что-то пошло не так. Попробуй ещё раз.';
}

export function scanPhoto(imageBase64: string, signal?: AbortSignal) {
  return post<ScanResult>('/scans', { image: imageBase64, mediaType: 'image/jpeg' }, signal);
}

export function moreRecipes(ingredients: string[], excludeTitles: string[]) {
  return post<{ recipes: Recipe[] }>('/scans/recipes', {
    ingredients: ingredients.slice(0, 60),
    excludeTitles: excludeTitles.slice(-40),
  });
}
