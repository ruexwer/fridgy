import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { ScanColors, ScanFonts, useScanTheme } from '@/constants/scan-theme';
import { capitalize } from '@/lib/format';
import type { Photo } from '@/lib/prepare-photo';
import type { DetectedIngredient } from '@/lib/scan-api';

import { AiCard, Header, PrimaryButton, RoundButton } from './parts';

export function AnalyzingView({
  photo,
  found,
  onCancel,
}: {
  photo: Photo;
  /** null, пока ждём ответ ИИ */
  found: DetectedIngredient[] | null;
  onCancel: () => void;
}) {
  const theme = useScanTheme();
  const [progress] = useState(() => new Animated.Value(0.05));
  const [frame, setFrame] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Пока ИИ думает, полоса медленно ползёт до 90 %, с ответом — доходит до конца
    const animation = Animated.timing(progress, {
      toValue: found ? 1 : 0.9,
      duration: found ? 400 : 15_000,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [found, progress]);

  const onLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) =>
    setFrame({ width: layout.width, height: layout.height });

  // Фото растянуто как cover — рамки переносим тем же масштабом и сдвигом
  const scale = Math.max(frame.width / photo.width, frame.height / photo.height);
  const shownWidth = photo.width * scale;
  const shownHeight = photo.height * scale;
  const offsetX = (frame.width - shownWidth) / 2;
  const offsetY = (frame.height - shownHeight) / 2;

  return (
    <>
      <Header right={<RoundButton icon="close" label="Отменить сканирование" onPress={onCancel} />} />

      <AiCard label="AI-помощник:">
        <Text style={[styles.title, { color: theme.text }]}>
          {found ? 'Продукты распознаны!' : 'Распознаём продукты…'}
        </Text>
        <View style={[styles.track, { backgroundColor: theme.track }]}>
          <Animated.View
            style={[
              styles.bar,
              { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
            ]}
          />
        </View>
      </AiCard>

      <View style={styles.frame} onLayout={onLayout}>
        <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        {frame.width > 0 &&
          found?.map((ingredient, index) => {
            const { box } = ingredient;
            if (!box) return null;
            const left = clamp(offsetX + box.x * shownWidth, 4, frame.width - 24);
            const top = clamp(offsetY + box.y * shownHeight, 26, frame.height - 24);
            const width = clamp(box.width * shownWidth, 20, frame.width - left - 4);
            const height = clamp(box.height * shownHeight, 20, frame.height - top - 4);
            return (
              <View key={`${ingredient.name}-${index}`} style={[styles.box, { left, top, width, height }]}>
                <Text style={styles.boxLabel} numberOfLines={1}>
                  {capitalize(ingredient.name)}
                </Text>
              </View>
            );
          })}
      </View>

      <Text style={[styles.note, { color: theme.textSecondary }]}>
        <Text style={{ color: ScanColors.accent }}>● </Text>
        Проверяем каждый продукт
      </Text>
      <PrimaryButton title="Анализируем ингредиенты…" busy />
      <Text style={[styles.note, { color: theme.textSecondary }]}>Это займёт всего несколько секунд</Text>
    </>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

const styles = StyleSheet.create({
  title: { fontFamily: ScanFonts.semiBold, fontSize: 18 },
  track: { height: 3, borderRadius: 2, overflow: 'hidden' },
  bar: { height: 3, backgroundColor: ScanColors.accent },
  frame: { flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: '#10222E' },
  box: {
    position: 'absolute',
    borderWidth: 1.5,
    borderRadius: 8,
    borderColor: ScanColors.accent,
    backgroundColor: 'rgba(22, 140, 225, 0.08)',
  },
  boxLabel: {
    position: 'absolute',
    top: -24,
    left: -1,
    maxWidth: 140,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: ScanColors.accent,
    color: '#FFFFFF',
    fontFamily: ScanFonts.semiBold,
    fontSize: 11,
  },
  note: { fontFamily: ScanFonts.regular, fontSize: 12, textAlign: 'center' },
});
