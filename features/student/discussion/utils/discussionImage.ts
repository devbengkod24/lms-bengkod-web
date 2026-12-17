export function imageFromApiOrigin(image: string) {
  const base = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING;
  if (!base) return null;
  try {
    const origin = new URL(base);
    const source = new URL(image, origin);
    return new URL(source.pathname + source.search, origin).href;
  } catch {
    return null;
  }
}
