import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert } from 'react-native';

/**
 * Выбор фото из галереи через expo-image-picker.
 * Возвращает uri выбранного фото и функцию, открывающую галерею.
 */
export function usePickImage(initialUri: string | null = null) {
  const [imageUri, setImageUri] = useState<string | null>(initialUri);

  const pickImage = async () => {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!granted) {
      Alert.alert(
        'Нет доступа к галерее',
        'Разрешите доступ к фото в настройках, чтобы выбрать изображение.'
      );
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) {
      return null;
    }

    const uri = result.assets[0].uri;
    setImageUri(uri);
    return uri;
  };

  return { imageUri, pickImage };
}
