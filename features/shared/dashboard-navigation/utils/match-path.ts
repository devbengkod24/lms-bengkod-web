/** Membuang query string, fragment, dan trailing slash sebelum dibandingkan. */
function normalize(value: string): string {
  const withoutQuery = value.split("?")[0].split("#")[0];
  if (withoutQuery.length > 1 && withoutQuery.endsWith("/")) {
    return withoutQuery.slice(0, -1);
  }
  return withoutQuery;
}

/**
 * Mencocokkan pathname aktif dengan href menu. `exact` dipakai untuk root
 * dashboard tiap role; selain itu pathname dianggap cocok jika sama persis
 * atau merupakan turunan langsung (dipisah "/") dari href.
 *
 * href kosong/hanya spasi (dipakai item `dynamicChildren` seperti asisten
 * "Kelas" yang tidak punya href navigasi nyata) tidak pernah cocok dengan
 * pathname apa pun, terlepas dari `exact` — tanpa ini, `normalize("")`
 * menghasilkan "" dan `startsWith("/")` akan benar untuk semua pathname.
 */
export function matchPath(pathname: string, href: string, exact?: boolean): boolean {
  const normalizedHref = normalize(href);
  if (normalizedHref.trim() === "") return false;

  const normalizedPathname = normalize(pathname);

  if (exact) {
    return normalizedPathname === normalizedHref;
  }

  if (normalizedPathname === normalizedHref) return true;
  const prefix = normalizedHref === "/" ? "/" : `${normalizedHref}/`;
  return normalizedPathname.startsWith(prefix);
}
