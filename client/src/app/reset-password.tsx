import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';

import { authApi } from '@/api/auth';
import { ApiError } from '@/api/client';
import { AuthButton } from '@/components/auth/auth-button';
import { AuthInput, type AuthInputRef } from '@/components/auth/auth-input';
import { AuthLayout } from '@/components/auth/auth-layout';
import { FormError } from '@/components/auth/form-error';
import { StatusView } from '@/components/auth/status-view';
import { useAuth } from '@/context/auth-context';
import { validatePassword } from '@/lib/validation';

// Открывается по ссылке из письма: <FRONTEND_URL>/reset-password?token=...
export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string | string[] }>();
  const router = useRouter();
  const { user } = useAuth();
  const confirmRef = useRef<AuthInputRef>(null);
  // Параметр может прийти массивом (?token=a&token=b) или пустым: тогда ссылка сломана
  const rawToken = Array.isArray(params.token) ? params.token[0] : params.token;
  const token = rawToken?.trim() || undefined;
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  // Сервер отклонил токен: просрочен или уже использован
  const [tokenRejected, setTokenRejected] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next = {
      password: validatePassword(password),
      confirm: confirm !== password ? 'Пароли не совпадают' : undefined,
    };
    setErrors(next);
    setFormError(null);
    if (next.password || next.confirm || !token) return;

    setLoading(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setTokenRejected(true);
      else setFormError(e instanceof Error ? e.message : 'Не удалось сменить пароль');
    } finally {
      setLoading(false);
    }
  };

  // Ссылка без токена или отклонённая сервером: сразу говорим об этом, не заставляя вводить пароли
  if (!token || tokenRejected) {
    return (
      <AuthLayout
        bottom={
          <AuthButton
            title="Запросить новую ссылку"
            onPress={() => router.replace('/forgot-password')}
          />
        }
      >
        <StatusView
          kind="error"
          title="Ссылка недействительна"
          text="Ссылка для сброса пароля устарела, уже использована или повреждена. Запросите новую."
        />
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout
        bottom={
          <AuthButton
            title={user ? 'На главную' : 'Войти'}
            onPress={() => router.replace(user ? '/' : '/login')}
          />
        }
      >
        <StatusView
          kind="success"
          title="Пароль обновлён!"
          text={user ? 'Новый пароль уже работает.' : 'Теперь можно войти с новым паролем.'}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Новый пароль"
      hint="Придумайте пароль не короче 8 символов."
      bottom={
        <>
          <FormError message={formError} />
          <AuthButton
            title="Сохранить пароль"
            onPress={submit}
            loading={loading}
            disabled={!!(errors.password || errors.confirm)}
          />
        </>
      }
    >
      <AuthInput
        icon="lock-closed-outline"
        placeholder="Новый пароль"
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          setErrors({});
          setFormError(null);
        }}
        error={errors.password}
        password
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmRef.current?.focus()}
      />
      <AuthInput
        icon="lock-closed-outline"
        placeholder="Повторить пароль"
        ref={confirmRef}
        value={confirm}
        onChangeText={(value) => {
          setConfirm(value);
          setErrors((prev) => ({ ...prev, confirm: undefined }));
          setFormError(null);
        }}
        error={errors.confirm}
        password
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
    </AuthLayout>
  );
}
