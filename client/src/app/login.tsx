import { useRef, useState } from 'react';
import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { AuthFooterLink } from '@/components/auth/auth-footer-link';
import { AuthInput, type AuthInputRef } from '@/components/auth/auth-input';
import { AuthLayout } from '@/components/auth/auth-layout';
import { FormError } from '@/components/auth/form-error';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { validateEmail } from '@/lib/validation';

export default function LoginScreen() {
  const theme = useTheme();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const hasErrors = !!(errors.email || errors.password);
  const passwordRef = useRef<AuthInputRef>(null);

  // Ошибка поля пропадает, как только пользователь его изменил, иначе кнопка остаётся заблокированной
  const edit = (field: 'email' | 'password', setter: (value: string) => void) => (value: string) => {
    setter(value);
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError(null);
  };

  const submit = async () => {
    const next = {
      email: validateEmail(email),
      password: password ? undefined : 'Введите пароль',
    };
    setErrors(next);
    setFormError(null);
    if (next.email || next.password) return;

    setLoading(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      // редирект на главную делает AuthGate в _layout
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Войти"
      hint="Войдите, чтобы сохранять рецепты и сканировать продукты."
    >
      <AuthInput
        icon="mail-open-outline"
        placeholder="Email"
        value={email}
        onChangeText={edit('email', setEmail)}
        error={errors.email}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <AuthInput
        icon="lock-closed-outline"
        placeholder="Пароль"
        ref={passwordRef}
        value={password}
        onChangeText={edit('password', setPassword)}
        error={errors.password}
        password
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Link href="/forgot-password" style={[styles.forgot, { color: theme.link }]}>
        Забыли пароль?
      </Link>
      <FormError message={formError} />
      <AuthButton title="Войти" onPress={submit} loading={loading} disabled={hasErrors} />
      <AuthFooterLink text="Нет аккаунта?" link="Зарегистрироваться" href="/register" />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  forgot: {
    alignSelf: 'flex-end',
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    marginVertical: 4,
  },
});
