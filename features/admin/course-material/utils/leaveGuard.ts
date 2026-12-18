type ClickLike = {
  defaultPrevented: boolean;
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

type AnchorLike = { href: string; target: string; hasDownload: boolean; inEditable: boolean };

// Tujuan yang perlu dikonfirmasi saat ada perubahan belum disimpan; null bila klik dibiarkan.
export function leaveTargetOf(click: ClickLike, anchor: AnchorLike | null, current: { href: string; origin: string; pathname: string; search: string }): string | null {
  if (click.defaultPrevented || click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return null;
  if (!anchor || anchor.target === "_blank" || anchor.hasDownload || anchor.inEditable) return null;
  const destination = new URL(anchor.href, current.href);
  const isSamePage = destination.pathname === current.pathname && destination.search === current.search;
  if (destination.origin !== current.origin || isSamePage) return null;
  return `${destination.pathname}${destination.search}${destination.hash}`;
}
