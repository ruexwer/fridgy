// В браузере нет файловой системы приложения: список лежит в localStorage, фото истории не храним
const KEY = 'fridgy.library';

export async function readLibrary(): Promise<string | null> {
  return globalThis.localStorage?.getItem(KEY) ?? null;
}

export async function writeLibrary(json: string) {
  globalThis.localStorage?.setItem(KEY, json);
}

export async function keepPhoto(_uri: string, _id: string): Promise<string | null> {
  return null;
}

export function photoUri(name: string) {
  return name;
}

export function removePhoto(_name: string) {}
