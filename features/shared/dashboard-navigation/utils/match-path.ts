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
 */
export function matchPath(pathname: string, href: string, exact?: boolean): boolean {
  const normalizedPathname = normalize(pathname);
  const normalizedHref = normalize(href);

  if (exact) {
    return normalizedPathname === normalizedHref;
  }

  if (normalizedPathname === normalizedHref) return true;
  return normalizedPathname.startsWith(`${normalizedHref}/`);
}
