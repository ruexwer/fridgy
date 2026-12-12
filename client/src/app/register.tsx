import { useRef, useState } from 'react';

import { AuthButton } from '@/components/auth/auth-button';
import { AuthFooterLink } from '@/components/auth/auth-footer-link';
import { AuthInput, type AuthInputRef } from '@/components/auth/auth-input';
import { AuthLayout } from '@/components/auth/auth-layout';
import { FormError } from '@/components/auth/form-error';
import { TermsCheckbox } from '@/components/auth/terms-checkbox';
import { useAuth } from '@/context/auth-context';
import { validateEmail, validateName, validatePassword } from '@/lib/validation';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const hasErrors = Object.values(errors).some(Boolean);
  const emailRef = useRef<AuthInputRef>(null);
  const passwordRef = useRef<AuthInputRef>(null);
  const confirmRef = useRef<AuthInputRef>(null);

  // Ошибка поля пропадает, как только пользователь его изменил, иначе кнопка остаётся заблокированной.
  // Смена пароля заодно снимает «Пароли не совпадают»: после правки сравнение уже неактуально
  const edit =
    (field: string, setter: (value: string) => void, also: string[] = []) =>
    (value: string) => {
      setter(value);
      setErrors((prev) => {
        const next = { ...prev, [field]: undefined };
        for (const key of also) next[key] = undefined;
        return next;
      });
      setFormError(null);
    };

  const submit = async () => {
    const next = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: confirm !== password ? 'Пароли не совпадают' : undefined,
      terms: accepted ? undefined : 'Примите условия, чтобы продолжить',
    };
    setErrors(next);
    setFormError(null);
    if (Object.values(next).some(Boolean)) return;

    setLoading(true);
    try {
      await signUp({
        email: email.trim().toLowerCase(),
        password,
        displayName: name.trim() || undefined,
      });
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Не удалось зарегистрироваться');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Создать аккаунт" hint="Сохраняй рецепты и получай идеи для себя.">
      <AuthInput
        icon="person-outline"
        placeholder="Имя"
        value={name}
        onChangeText={edit('name', setName)}
        error={errors.name}
        autoCapitalize="words"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <AuthInput
        icon="mail-open-outline"
        placeholder="Email"
        ref={emailRef}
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
        onChangeText={edit('password', setPassword, ['confirm'])}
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
        onChangeText={edit('confirm', setConfirm)}
        error={errors.confirm}
        password
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <TermsCheckbox
        checked={accepted}
        onToggle={() => {
          setAccepted((v) => !v);
          setErrors((prev) => ({ ...prev, terms: undefined }));
        }}
        error={errors.terms}
      />
      <FormError message={formError} />
      <AuthButton
        title="Зарегистрироваться"
        onPress={submit}
        loading={loading}
        disabled={hasErrors}
      />
      <AuthFooterLink text="Уже есть аккаунт?" link="Войти" href="/login" />
    </AuthLayout>
  );
}
