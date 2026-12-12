// Сообщения сервера (NestJS + zod) на английском. Пользователю показываем русские.

const KNOWN: Record<string, string> = {
  'Invalid email or password': 'Неверный email или пароль',
  'Email already registered': 'Этот email уже зарегистрирован',
  'Invalid or expired password reset token': 'Ссылка недействительна или устарела',
  'Missing access token': 'Нужно войти заново',
  'Invalid access token': 'Нужно войти заново',
  'Invalid or expired access token': 'Нужно войти заново',
  'Access token has been revoked': 'Нужно войти заново',
  'Validation failed': 'Проверьте введённые данные',
  'Password is required': 'Введите пароль',
  'Password must be at least 8 characters': 'Минимум 8 символов',
  'Password must be at most 128 characters': 'Максимум 128 символов',
  'Password cannot contain only whitespace': 'Пароль не может состоять из пробелов',
  'Display name must be at least 2 characters': 'Имя: минимум 2 символа',
  'Display name must be at most 100 characters': 'Имя: максимум 100 символов',
  'Something went wrong': 'Что-то пошло не так. Попробуйте позже',
  'Too Many Requests': 'Слишком много запросов. Подождите минуту и попробуйте снова',
};

const BY_STATUS: Record<number, string> = {
  400: 'Проверьте введённые данные',
  401: 'Нужно войти заново',
  403: 'Нет доступа',
  404: 'Не найдено',
  409: 'Такая запись уже существует',
  413: 'Файл слишком большой',
  429: 'Слишком много запросов. Подождите минуту и попробуйте снова',
  502: 'Сервер временно недоступен. Попробуйте позже',
  504: 'Сервер не ответил вовремя. Попробуйте ещё раз',
};

const FIELD_NAMES: Record<string, string> = {
  email: 'Email',
  password: 'Пароль',
  newPassword: 'Пароль',
  displayName: 'Имя',
  token: 'Ссылка',
};

// Элемент errors[] в ответе 400: issue из zod (v4)
type ZodIssue = {
  code?: string;
  path?: (string | number)[];
  message?: string;
  format?: string;
  minimum?: number;
  maximum?: number;
};

function issueMessage(issue: ZodIssue): string | undefined {
  if (issue.message && KNOWN[issue.message]) return KNOWN[issue.message];

  const field = typeof issue.path?.[0] === 'string' ? issue.path[0] : undefined;
  const name = field ? (FIELD_NAMES[field] ?? field) : 'Поле';

  if (issue.code === 'invalid_format' && issue.format === 'email') return 'Некорректный email';
  if (issue.code === 'invalid_format') return `${name}: неверный формат`;
  if (issue.code === 'too_small') {
    return issue.minimum === 1 ? `${name}: заполните поле` : `${name}: минимум ${issue.minimum} симв.`;
  }
  if (issue.code === 'too_big') return `${name}: максимум ${issue.maximum} симв.`;
  if (issue.code === 'invalid_type') return `${name}: заполните поле`;
  if (issue.code === 'unrecognized_keys') return 'Лишние поля в запросе';
  return undefined;
}

const hasCyrillic = (text: string) => /[А-Яа-яЁё]/.test(text);

export function translateError(
  status: number,
  message: string | undefined,
  issues: ZodIssue[] | undefined,
  fallback: string,
): string {
  const fromIssue = issues?.length ? issueMessage(issues[0]) : undefined;
  if (fromIssue) return fromIssue;
  if (message) {
    if (KNOWN[message]) return KNOWN[message];
    // Сообщение уже на русском — оставляем как есть
    if (hasCyrillic(message)) return message;
  }
  return BY_STATUS[status] ?? (status >= 500 ? 'Ошибка сервера. Попробуйте позже' : fallback);
}
