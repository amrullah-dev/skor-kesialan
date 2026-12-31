// localStorage bisa melempar error saat diblokir browser. Situs tetap harus bisa dibaca,
// jadi preferensi dan posisi baca dianggap tidak ada.
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    console.warn(`Tidak bisa membaca "${key}" dari localStorage`, error);
    return null;
  }
}

export function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`Tidak bisa menyimpan "${key}" ke localStorage`, error);
  }
}
