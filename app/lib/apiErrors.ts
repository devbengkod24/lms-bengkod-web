type AnyError = any;

/**
 * Mendapatkan pesan error dari response API BE (dengan prioritas error validasi dari localization BE).
 */
const fieldMapping: Record<string, string> = {
  file: "File",
  lecture_id: "Dosen",
  image: "Gambar",
  background_image: "Gambar Background",
  title: "Judul",
  description: "Deskripsi",
  short_description: "Deskripsi Singkat",
  email: "Email",
  password: "Kata Sandi",
  name: "Nama",
  subject: "Subjek",
  comment: "Komentar",
  rating: "Rating",
  date_event: "Tanggal Event",
  is_active: "Status Aktif",
  identity_code: "NIM/NIDN/Identity Code",
  course_id: "Kursus",
  classroom_id: "Kelas",
  path_id: "Alur Pembelajaran",
  "configuration.max_attempts": " ",
  "configuration.duration": " ",
  "configuration.duration_minutes": " ",
  "configuration.passing_grade": " ",
  "configuration.passing_percentage": " ",
};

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
  error: AnyError,
  fallback = "Terjadi kesalahan"
): string {
  // 1. Cek error validasi field-level dari BE (biasanya berupa object)
  const metaError = 
    error?.error ||
    error?.data?.error || 
    error?.response?.data?.error ||
    error?.response?.data?.meta?.error ||
    error?.data?.meta?.error;

  if (metaError && typeof metaError === "object" && !Array.isArray(metaError)) {
    // Sort the keys of metaError based on the fieldOrder
    const keys = Object.keys(metaError).sort((a, b) => {
      const idxA = fieldOrder.indexOf(a);
      const idxB = fieldOrder.indexOf(b);
      
      // If a key is not in fieldOrder, put it at the end
      const posA = idxA === -1 ? 999 : idxA;
      const posB = idxB === -1 ? 999 : idxB;
      
      return posA - posB;
    });

    for (const field of keys) {
      const val = metaError[field];
      const msgs = Array.isArray(val) ? val : [val];
      for (const msg of msgs) {
        if (msg) {
          const msgStr = String(msg);
          const cleanField = fieldMapping[field] || field;
          const lowerMsg = msgStr.toLowerCase();
          const lowerField = cleanField.toLowerCase();
          
          if (lowerMsg.includes(lowerField) || (lowerField === "dosen" && lowerMsg.includes("lecture"))) {
            return msgStr;
          } else {
            return `${cleanField}: ${msgStr}`;
          }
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
    error?.data?.message ||
    error?.response?.data?.meta?.message ||
    error?.data?.meta?.message ||
    error?.response?.data?.message ||
    error?.message;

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
export function getApiSuccessMessage(response: any, fallback = "Berhasil"): string {
  return response?.meta?.message || response?.message || fallback;
}
