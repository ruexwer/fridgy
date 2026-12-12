import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'fridgy_access_token';

// expo-secure-store не работает в вебе — там используем localStorage (только для разработки).
const isWeb = Platform.OS === 'web';

export async function saveAccessToken(token: string): Promise<void> {
  if (isWeb) {
    globalThis.localStorage?.setItem(ACCESS_TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

export async function getAccessToken(): Promise<string | null> {
  if (isWeb) {
    return globalThis.localStorage?.getItem(ACCESS_TOKEN_KEY) ?? null;
  }
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function clearAccessToken(): Promise<void> {
  if (isWeb) {
    globalThis.localStorage?.removeItem(ACCESS_TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
}

// Последний известный пользователь: нужен, чтобы после перезапуска без сети остаться в аккаунте
// и не терять displayName (сервер в /auth/me его не отдаёт)
const USER_KEY = 'fridgy_user';

export async function saveCachedUser(user: unknown): Promise<void> {
  const raw = JSON.stringify(user);
  if (isWeb) {
    globalThis.localStorage?.setItem(USER_KEY, raw);
    return;
  }
  await SecureStore.setItemAsync(USER_KEY, raw);
}

export async function getCachedUser<T>(): Promise<T | null> {
  try {
    const raw = isWeb
      ? (globalThis.localStorage?.getItem(USER_KEY) ?? null)
      : await SecureStore.getItemAsync(USER_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function clearCachedUser(): Promise<void> {
  if (isWeb) {
    globalThis.localStorage?.removeItem(USER_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(USER_KEY);
}
