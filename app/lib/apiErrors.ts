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

export function getApiErrorMessage(
  error: unknown,
  fallback = "Terjadi kesalahan"
): string {
  // 1. Cek error validasi field-level dari BE (biasanya berupa object)
  const metaError =
    pick(error, "error") ||
    pick(error, "data", "error") ||
    pick(error, "response", "data", "error") ||
    pick(error, "response", "data", "meta", "error") ||
    pick(error, "data", "meta", "error");

  // Validasi yang jatuh ke Handler BE (submit, grade, reorder) memakai meta.errors
  const metaErrors =
    pick(error, "data", "errors") ||
    pick(error, "response", "data", "meta", "errors") ||
    pick(error, "data", "meta", "errors");

  const fieldErrors = isObject(metaError) ? metaError : metaErrors;

  if (isObject(fieldErrors)) {
    // Sort the keys of fieldErrors based on the fieldOrder
    const keys = Object.keys(fieldErrors).sort((a, b) => {
      const idxA = fieldOrder.indexOf(a);
      const idxB = fieldOrder.indexOf(b);

      // If a key is not in fieldOrder, put it at the end
      const posA = idxA === -1 ? 999 : idxA;
      const posB = idxB === -1 ? 999 : idxB;

      return posA - posB;
    });

    for (const field of keys) {
      const val = fieldErrors[field];
      const msgs = Array.isArray(val) ? val : [val];
      for (const msg of msgs) {
        if (msg) {
          // BE sudah dipastikan selalu mengirim pesan yang self-explanatory
          return String(msg);
        }
      }
    }
  }

  const translateAttempts = (msg: string): string => {
    const lower = msg.trim().toLowerCase();
    if (lower.includes("too many attempts") || lower.includes("too many requests")) {
      return "Terlalu banyak percobaan. Silakan coba lagi nanti.";
    }
    return msg;
  };

  if (metaError && typeof metaError === "string") {
    return translateAttempts(metaError);
  }

  // 2. Cek top-level message atau exception message
  const metaMessage =
    pick(error, "data", "message") ||
    pick(error, "response", "data", "meta", "message") ||
    pick(error, "data", "meta", "message") ||
    pick(error, "response", "data", "message") ||
    pick(error, "message");

  // Hindari mengembalikan pesan internal axios/request.ts seperti "API Request for..." / "API POST Request for..."
  const isInternalMsg = (s: string) =>
    /^API\s+(GET|POST|PUT|DELETE|PATCH)?\s*Request for/.test(s) ||
    s.startsWith("API Request for");

  if (metaMessage && typeof metaMessage === "string" && !isInternalMsg(metaMessage)) {
    return translateAttempts(metaMessage);
  }

  return fallback;
}

/**
 * Mendapatkan pesan sukses dari response API BE.
 */
export function getApiSuccessMessage(response: unknown, fallback = "Berhasil"): string {
  const message = pick(response, "meta", "message") || pick(response, "message");
  return typeof message === "string" && message ? message : fallback;
}
