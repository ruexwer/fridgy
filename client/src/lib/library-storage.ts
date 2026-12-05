import { Directory, File, Paths } from 'expo-file-system';

const dataFile = () => new File(Paths.document, 'library.json');
const photoDir = () => new Directory(Paths.document, 'history');

export async function readLibrary(): Promise<string | null> {
  const file = dataFile();
  return file.exists ? file.text() : null;
}

export async function writeLibrary(json: string) {
  const file = dataFile();
  if (!file.exists) file.create();
  await file.write(json);
}

// Снимок из кэша может исчезнуть — копируем в документы. Храним только имя: путь к документам меняется
export async function keepPhoto(uri: string, id: string): Promise<string | null> {
  try {
    photoDir().create({ intermediates: true, idempotent: true });
    const name = `${id}.jpg`;
    await new File(uri).copy(new File(photoDir(), name));
    return name;
  } catch (error) {
    console.warn('Не удалось сохранить фото в историю', error);
    return null;
  }
}

export function photoUri(name: string) {
  return new File(photoDir(), name).uri;
}

export function removePhoto(name: string) {
  try {
    const file = new File(photoDir(), name);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn('Не удалось удалить фото из истории', error);
  }
}
