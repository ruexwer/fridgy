import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export type Photo = { uri: string; width: number; height: number };
export type PreparedPhoto = Photo & { base64: string };

const MAX_SIDE = 1280;

// Уменьшаем фото и переводим в JPEG (в том числе HEIC из галереи): быстрее загрузка и дешевле ИИ
export async function preparePhoto(photo: Photo): Promise<PreparedPhoto> {
  const context = ImageManipulator.manipulate(photo.uri);
  if (Math.max(photo.width, photo.height) > MAX_SIDE) {
    context.resize(photo.width >= photo.height ? { width: MAX_SIDE } : { height: MAX_SIDE });
  }
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  if (!saved.base64) throw new Error('Не удалось прочитать фото.');
  return { uri: saved.uri, width: saved.width, height: saved.height, base64: saved.base64 };
}
