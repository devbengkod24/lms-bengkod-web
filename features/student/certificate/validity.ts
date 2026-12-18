export function certificateValidity(expiresAt: string | null | undefined, now: number) {
  if (expiresAt === null) return "unlimited";
  const end = Date.parse(expiresAt ?? "");
  if (!Number.isFinite(end)) return "unknown";
  if (end <= now) return "expired";
  return end - now <= 30 * 86_400_000 ? "expiring" : "active";
}

export function certificatePdfUrl(value?: string | null) {
  const url = value?.trim();
  if (!url) return null;
  try {
    const parsed = new URL(url, "https://localhost");
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.hostname === "inicertificate") return null;
    return /^(https?:\/\/|\/(?!\/))/i.test(url) ? url : null;
  } catch {
    return null;
  }
}
