import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { authApi } from '@/api/auth';
import { AuthButton } from '@/components/auth/auth-button';
import { AuthFooterLink } from '@/components/auth/auth-footer-link';
import { AuthInput } from '@/components/auth/auth-input';
import { AuthLayout } from '@/components/auth/auth-layout';
import { FormError } from '@/components/auth/form-error';
import { StatusView } from '@/components/auth/status-view';
import { useTheme } from '@/hooks/use-theme';
import { validateEmail } from '@/lib/validation';

// Через сколько секунд можно запросить письмо повторно
const RESEND_COOLDOWN_S = 60;

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const submit = async () => {
    if (loading || cooldown > 0) return;
    const error = validateEmail(email);
    setEmailError(error);
    setFormError(null);
    if (error) return;

    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim().toLowerCase());
      setSent(true);
      setCooldown(RESEND_COOLDOWN_S);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Не удалось отправить письмо');
    } finally {
      setLoading(false);
    }
  };

  // Вернуться к форме с тем же адресом, чтобы поправить опечатку
  const changeEmail = () => {
    setSent(false);
    setFormError(null);
    setCooldown(0);
  };

  // Экран «Проверьте почту!»: повторная отправка с паузой и возможность сменить email
  if (sent) {
    return (
      <AuthLayout
        bottom={
          <AuthButton
            title={cooldown > 0 ? `Отправить ещё раз (${cooldown} с)` : 'Отправить ещё раз'}
            onPress={submit}
            loading={loading}
            disabled={cooldown > 0}
          />
        }
      >
        <StatusView
          kind="mail"
          title="Проверьте почту!"
          text={`Мы отправили ссылку для сброса пароля на ${email.trim().toLowerCase()}`}
        />
        <FormError message={formError} />
        <Pressable onPress={changeEmail} hitSlop={8} style={styles.change}>
          <Text style={[styles.changeText, { color: theme.link }]}>Изменить email</Text>
        </Pressable>
        <AuthFooterLink text="Вспомнили пароль?" link="Войти" href="/login" />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Забыли пароль?"
      hint="Введите email, и мы пришлём ссылку для создания нового пароля."
      bottom={
        <>
          <FormError message={formError} />
          <AuthButton
            title="Отправить ссылку"
            onPress={submit}
            loading={loading}
            disabled={!!emailError}
          />
        </>
      }
    >
      <AuthInput
        icon="mail-open-outline"
        placeholder="Email"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setEmailError(undefined);
          setFormError(null);
        }}
        error={emailError}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={submit}
      />
      <AuthFooterLink text="Вспомнили пароль?" link="Войти" href="/login" />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  change: { alignSelf: 'center', marginTop: 16 },
  changeText: { fontFamily: 'Manrope_600SemiBold', fontSize: 13 },
});
