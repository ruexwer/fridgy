import { Stack } from 'expo-router';

// Стек внутри вкладки «Главная»: сканер открывается поверх неё, а панель вкладок остаётся на месте
export default function HomeLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
