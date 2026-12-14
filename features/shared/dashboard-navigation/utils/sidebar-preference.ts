/**
 * Menentukan status buka/tutup sidebar dari nilai mentah `localStorage["sidebar_open"]`.
 * Mobile selalu dianggap tertutup secara default, terlepas dari preferensi tersimpan,
 * supaya sidebar tidak menutupi layar kecil saat pertama kali render di client.
 */
export function readSidebarOpen(stored: string | null, isMobile: boolean): boolean {
  if (isMobile) return false;
  if (stored === null) return true;
  return stored !== "false";
}
