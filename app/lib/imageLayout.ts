import type { CSSProperties } from "react";
import { marked, type Tokens } from "marked";

export const IMAGE_WIDTHS = ["25", "50", "75", "100"] as const;
export const IMAGE_ALIGNS = ["left", "center", "right"] as const;
export const MEDIA_MAX_WIDTH = 720;

export type ImageAlign = (typeof IMAGE_ALIGNS)[number];

export interface ImageLayout {
  url: string;
  width: string;
  align: ImageAlign;
}

const MIN_IMAGE_WIDTH = 10;
const LAYOUT_SUFFIX = /#w=(auto|[1-9]\d?|100)&a=(left|center|right)$/;
// Subset dari deviceSizes + imageSizes bawaan Next, satu-satunya lebar yang diterima /_next/image.
const OPTIMIZED_WIDTHS = [256, 384, 640, 750, 828, 1080, 1200, 1920];

// Ukuran disimpan sebagai fragment di akhir URL karena BE hanya menyimpan `content` berupa string.
export function parseImageUrl(raw: string): ImageLayout {
  const match = LAYOUT_SUFFIX.exec(raw);
  if (!match) return { url: raw, width: "auto", align: "center" };
  return {
    url: raw.slice(0, match.index),
    width: match[1],
    align: match[2] as ImageAlign,
  };
}

export function formatImageUrl({ url, width, align }: ImageLayout): string {
  if (width === "auto" && align === "center") return url;
  return `${url}#w=${width}&a=${align}`;
}

export function toImageWidth(percent: number): string {
  return String(Math.min(100, Math.max(MIN_IMAGE_WIDTH, Math.round(percent))));
}

export function imageLayoutStyle({ width, align }: Omit<ImageLayout, "url">): CSSProperties {
  return {
    display: "block",
    width:
      width === "auto"
        ? "fit-content"
        : `min(${width}%, ${(MEDIA_MAX_WIDTH * Number(width)) / 100}px)`,
    maxWidth: `min(100%, ${MEDIA_MAX_WIDTH}px)`,
    height: "auto",
    marginLeft: align === "left" ? "0" : "auto",
    marginRight: align === "right" ? "0" : "auto",
    borderRadius: "8px",
  };
}

const optimizableHosts = (process.env.NEXT_PUBLIC_IMAGE_DOMAINS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

function isOptimizable(url: string): boolean {
  if (/\.svg($|[?#])/i.test(url)) return false;
  try {
    return optimizableHosts.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

// Gambar yang dikecilkan diambil versi kecilnya dari /_next/image agar tidak buram/bergerigi akibat downscale browser.
export function imageSources({ url, width }: Omit<ImageLayout, "align">): {
  src: string;
  srcSet?: string;
  sizes?: string;
} {
  if (width === "auto" || !isOptimizable(url)) return { src: url };
  return {
    src: url,
    srcSet: OPTIMIZED_WIDTHS.map(
      (size) => `/_next/image?url=${encodeURIComponent(url)}&w=${size}&q=90 ${size}w`,
    ).join(", "),
    sizes: `${(MEDIA_MAX_WIDTH * Number(width)) / 100}px`,
  };
}

export function layoutImageProps(raw: string) {
  const layout = parseImageUrl(raw);
  return { ...imageSources(layout), style: imageLayoutStyle(layout) };
}

function toCssText(style: CSSProperties): string {
  return Object.entries(style)
    .map(([key, value]) => `${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}:${value}`)
    .join(";");
}

const markedRenderer = new marked.Renderer();

export function renderLayoutImage(token: Tokens.Image): string {
  const layout = parseImageUrl(token.href);
  const { srcSet, sizes } = imageSources(layout);
  const responsive = srcSet ? ` srcset="${srcSet.replace(/&/g, "&amp;")}" sizes="${sizes}"` : "";
  return markedRenderer
    .image({ ...token, href: layout.url })
    .replace("<img ", `<img style="${toCssText(imageLayoutStyle(layout))}"${responsive} `);
}
