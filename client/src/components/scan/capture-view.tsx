import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScanColors, ScanFonts, useScanTheme } from '@/constants/scan-theme';
import type { Photo } from '@/lib/prepare-photo';

import { AiCard, Header, PrimaryButton, RoundButton } from './parts';

export function CaptureView({
  cameraActive,
  error,
  onPhoto,
}: {
  cameraActive: boolean;
  error: string | null;
  onPhoto: (photo: Photo) => void;
}) {
  const theme = useScanTheme();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [torch, setTorch] = useState(false);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const granted = permission?.granted ?? false;
  const message = localError ?? error;

  const takePhoto = async () => {
    setBusy(true);
    setLocalError(null);
    try {
      const photo = await camera.current?.takePictureAsync({ quality: 0.8 });
      if (photo) onPhoto(photo);
    } catch {
      setLocalError('Не получилось сделать фото. Попробуй ещё раз или загрузи из галереи.');
    } finally {
      setBusy(false);
    }
  };

  const pickFromGallery = async () => {
    setLocalError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.9,
      });
      if (!result.canceled) onPhoto(result.assets[0]);
    } catch {
      setLocalError('Не получилось открыть галерею.');
    }
  };

  const allowCamera = () => {
    // После отказа система больше не показывает запрос — отправляем в настройки
    if (permission && !permission.canAskAgain) void Linking.openSettings();
    else void requestPermission();
  };

  return (
    <>
      <Header
        right={
          <RoundButton
            icon={torch ? 'flashlight' : 'flashlight-outline'}
            label={torch ? 'Выключить фонарик' : 'Включить фонарик'}
            active={torch}
            onPress={() => setTorch((value) => !value)}
          />
        }
      />

      <AiCard>
        <Text style={[styles.cardText, { color: message ? theme.danger : theme.text }]}>
          {message ?? 'Сфотографируй продукты, и Fridgy предложит простые рецепты'}
        </Text>
      </AiCard>

      <View style={styles.frame}>
        {granted && cameraActive && (
          <CameraView
            ref={camera}
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={torch}
            onCameraReady={() => setReady(true)}
            onMountError={() => setLocalError('Камера недоступна. Загрузи фото из галереи.')}
          />
        )}
        {permission && !granted && (
          <View style={styles.permission}>
            <Ionicons name="camera-outline" size={40} color="#FFFFFF" />
            <Text style={styles.permissionText}>Разреши доступ к камере, чтобы сканировать продукты</Text>
            <Pressable style={styles.permissionButton} onPress={allowCamera} accessibilityRole="button">
              <Text style={styles.permissionButtonText}>
                {permission.canAskAgain ? 'Разрешить камеру' : 'Открыть настройки'}
              </Text>
            </Pressable>
          </View>
        )}
        {granted && (
          <View style={styles.hint}>
            <Text style={styles.hintText}>Поместите продукты в кадр</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          title="Сканировать продукты"
          icon="scan-outline"
          disabled={!granted || !ready || busy}
          onPress={takePhoto}
        />
        <Pressable
          onPress={pickFromGallery}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.gallery,
            { backgroundColor: theme.surface, borderColor: theme.border },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="images-outline" size={22} color={ScanColors.accent} />
          <Text style={[styles.galleryText, { color: theme.text }]}>Загрузить из галереи</Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  cardText: { fontFamily: ScanFonts.semiBold, fontSize: 16, lineHeight: 21 },
  frame: { flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: '#10222E' },
  permission: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  permissionText: {
    fontFamily: ScanFonts.regular,
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  permissionButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: ScanColors.primary,
  },
  permissionButtonText: { fontFamily: ScanFonts.semiBold, fontSize: 14, color: '#FFFFFF' },
  hint: {
    position: 'absolute',
    bottom: 18,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 40, 58, 0.75)',
  },
  hintText: { fontFamily: ScanFonts.regular, fontSize: 13, color: '#FFFFFF' },
  actions: { gap: 12 },
  gallery: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryText: { fontFamily: ScanFonts.semiBold, fontSize: 15 },
  pressed: { opacity: 0.7 },
});
