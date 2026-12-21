type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const pick = (value: unknown, ...path: string[]): unknown =>
  path.reduce<unknown>((current, key) => (isObject(current) ? current[key] : undefined), value);

/**
 * Mendapatkan pesan error dari response API BE (dengan prioritas error validasi dari localization BE).
 */
const fieldOrder = [
  // Kursus / Course fields
  "title",
  "tools",
  "level",
  "lecture_id",
  "description",
  "image",
  "background_image",
  "file",

  // Quiz configuration fields
  "configuration.max_attempts",
  "configuration.duration_minutes",
  "configuration.passing_grade",

  // Event / other fields
  "name",
  "email",
  "password",
  "password_confirmation",
  "identity_code",
  "comment",
  "rating",
  "subject",
  "date_event",
  "is_active",
];

const messages: Record<number, string> = {
  401: "Sesi Anda telah berakhir. Silakan masuk kembali.",
  403: "Anda tidak memiliki akses untuk tindakan ini.",
  404: "Data yang Anda cari tidak ditemukan.",
  408: "Respons terlalu lama. Silakan coba lagi.",
  429: "Terlalu banyak percobaan. Silakan coba lagi nanti.",
  500: "Terjadi gangguan pada sistem. Silakan coba lagi nanti.",
  503: "Layanan sedang tidak tersedia. Silakan coba lagi nanti.",
};

const networkMessage = "Koneksi bermasalah. Periksa jaringan Anda.";
const unconfirmed = "Pengiriman jawaban belum terkonfirmasi. Periksa status tugas sebelum mengirim ulang.";

function userMessage(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return;
  if (/^\s*(?:<(!doctype|html)|(?:type|reference|syntax)?error:|error setting up|ERR_[A-Z_]+)/i.test(value)) return;
  if (/no response received|network error|failed to fetch|^timeout |^request timed out/i.test(value)) return;
  if (/api\s+(?:(?:get|post|put|delete|patch)\s+)?request\b|\bapi\/v\d+\/|https?:\/\/|SQLSTATE|AxiosError|\bException\b|stack trace|\.php:\d+/i.test(value)) return;
  if (/^server error|^bad gateway|failed with status|^unauthenticated|^unauthorized|^forbidden|^not found|^internal server error|^service unavailable/i.test(value)) return;
  if (/too many (attempts|requests)/i.test(value)) return messages[429];
  return value;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Terjadi kesalahan",
  context?: "assignment-submit" | "login" | "inline"
): string {
  // request.ts menyimpan meta di data dan respons lengkap di body.
  const sources = [
    pick(error, "response", "data", "meta"), pick(error, "data", "meta"),
    pick(error, "meta"), pick(error, "data"), pick(error, "response", "data"),
    pick(error, "body", "meta"), pick(error, "body"), error,
  ].filter(isObject);

  for (const source of sources) {
    for (const fields of [source.error, source.errors]) {
      if (!isObject(fields)) continue;
      const keys = Object.keys(fields);
      const priority = (key: string) => fieldOrder.includes(key) ? fieldOrder.indexOf(key) : fieldOrder.length;
      keys.sort((a, b) => priority(a) - priority(b));
      for (const key of keys) {
        const value = fields[key];
        for (const item of Array.isArray(value) ? value : [value]) {
          const validation = userMessage(item);
          if (validation) return validation;
        }
      }
    }
  }

  const status = Number(pick(error, "response", "status") ?? pick(error, "status"));
  const code = pick(error, "code");
  const raw = String(typeof error === "string" ? error : pick(error, "message") ?? "");
  const safeFallback = fallback === "" ? "" : userMessage(fallback) ?? "Terjadi kesalahan. Silakan coba lagi.";

  if (status === 429) return messages[429];
  if (status === 408 || status === 504) return context === "assignment-submit" ? unconfirmed : messages[408];


  if (!status) {
    if (/access token not found/i.test(raw)) return messages[401];
    const timeout = code === "ECONNABORTED" || code === "ETIMEDOUT" || /^(?:request )?timeout|timed out/i.test(raw);
    const network = code === "ERR_NETWORK" || /no response received|network error|failed to fetch|load failed/i.test(raw);
    if (timeout || network || (pick(error, "request") && !pick(error, "response"))) {
      if (context === "assignment-submit") return unconfirmed;
      return timeout ? messages[408] : networkMessage;
    }
  }

  // Utamakan alasan spesifik dari backend, misalnya kelas sudah tidak aktif.
  for (const source of sources) {
    if (status >= 500 && source === error) continue;
    const reason = userMessage(source.error) ?? userMessage(source.message);
    if (reason) return reason;
  }
  if (status >= 500) return context === "inline" ? safeFallback : messages[status] ?? messages[500];
  if (status === 401 && context === "login") return safeFallback;
  return messages[status] ?? safeFallback;
}

/**
 * Mendapatkan pesan sukses dari response API BE.
 */
export function getApiSuccessMessage(response: unknown, fallback = "Berhasil"): string {
  const message = pick(response, "meta", "message") || pick(response, "message");
  return typeof message === "string" && message ? message : fallback;
}
