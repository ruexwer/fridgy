import { Alert, Platform } from 'react-native';

export function confirm(title: string, message: string, action: string, onConfirm: () => void) {
  // На вебе Alert из React Native ничего не показывает
  if (Platform.OS === 'web') {
    if (globalThis.confirm(`${title}\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Отмена', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onConfirm },
  ]);
}
