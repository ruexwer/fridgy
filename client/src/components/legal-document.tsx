import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  sections: { heading: string; text: string }[];
};

// Экран с юридическим текстом («Условия», «Политика»). Открывается со страницы регистрации,
// поэтому кнопка возвращает туда: вкладки не хранят историю переходов
export function LegalDocument({ title, sections }: Props) {
  const theme = useTheme();
  const router = useRouter();
  return (
    <View style={[styles.screen, { backgroundColor: theme.screen }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
        {sections.map((section) => (
          <View key={section.heading} style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.heading, { color: theme.textPrimary }]}>{section.heading}</Text>
            <Text style={[styles.text, { color: theme.textMuted }]}>{section.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.bottom}>
        <AuthButton title="Назад" onPress={() => router.replace('/register')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 72, paddingBottom: 16, gap: 12 },
  title: { fontFamily: 'Manrope_700Bold', fontSize: 28, lineHeight: 36, marginBottom: 8 },
  card: { borderRadius: 22, padding: 18, gap: 6 },
  heading: { fontFamily: 'Manrope_600SemiBold', fontSize: 15 },
  text: { fontFamily: 'Manrope_400Regular', fontSize: 13, lineHeight: 19 },
  bottom: { paddingHorizontal: 20, paddingBottom: 28, paddingTop: 8 },
});
