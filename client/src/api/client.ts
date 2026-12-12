import { API_URL } from '@/lib/config';
import { getAccessToken } from '@/lib/token-storage';

import { translateError } from './error-messages';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST';
  body?: unknown;
  auth?: boolean;
  /** Явный токен (например, сразу после логина, пока он ещё не сохранён). */
  token?: string;
  /** Отмена запроса снаружи, например signal из TanStack Query. */
  signal?: AbortSignal;
  /** Через сколько мс прервать запрос с ошибкой 408. */
  timeoutMs?: number;
};

// Статус ApiError, когда запрос не уложился в timeoutMs
export const TIMEOUT_STATUS = 408;

// Достаёт сообщение из ответа NestJS ({ message: string | string[], errors?: [...] })
// и переводит его на русский: интерфейс приложения русский, сервер отвечает по-английски
function extractMessage(data: unknown, status: number, fallback: string): string {
  let message: string | undefined;
  let issues: Parameters<typeof translateError>[2];
  if (data && typeof data === 'object') {
    const d = data as { message?: unknown; errors?: unknown };
    if (Array.isArray(d.errors)) issues = d.errors as typeof issues;
    if (typeof d.message === 'string') message = d.message;
    else if (Array.isArray(d.message) && typeof d.message[0] === 'string') message = d.message[0];
  }
  return translateError(status, message, issues, fallback);
}

// Глобальная реакция на 401 у запросов с токеном: AuthProvider выходит из аккаунта.
// Передаём токен, с которым ушёл запрос, чтобы запоздалый ответ не разлогинил новую сессию
type UnauthorizedHandler = (failedToken: string) => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
}

export async function request<T>(
  path: string,
  { method = 'GET', body, auth = false, token, signal, timeoutMs }: RequestOptions = {},
): Promise<T> {
  // FormData отправляем как есть: fetch сам выставит multipart/form-data с boundary
  const isForm = body instanceof FormData;
  const headers: Record<string, string> = isForm ? {} : { 'Content-Type': 'application/json' };

  let sentToken: string | null = null;
  if (auth || token) {
    sentToken = token ?? (await getAccessToken());
    if (sentToken) headers.Authorization = `Bearer ${sentToken}`;
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = timeoutMs
    ? setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs)
    : undefined;
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort);

  let response: Response;
  let text: string;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    text = await response.text();
  } catch (error) {
    if (__DEV__) console.warn(`fetch ${method} ${API_URL}${path} failed:`, error);
    if (timedOut) {
      throw new ApiError('Сервер не ответил вовремя. Попробуйте ещё раз', TIMEOUT_STATUS);
    }
    throw new ApiError('Не удалось подключиться к серверу', 0);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }

  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && sentToken) unauthorizedHandler?.(sentToken);
    throw new ApiError(
      extractMessage(data, response.status, 'Что-то пошло не так'),
      response.status,
    );
  }

  return data as T;
}
