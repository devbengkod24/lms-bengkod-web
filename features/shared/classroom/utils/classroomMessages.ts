// Extract message dari response BE.
// BE response shape: { data: {...}, meta: { message: "..." } }
// Untuk Axios: response.data.meta.message (success) atau error.response.data.meta.message (error)
export const getApiMessage = (response: any, fallback: string): string => {
  return (
    response?.data?.meta?.message ||
    response?.data?.message ||
    response?.meta?.message ||
    fallback
  );
};

export { getApiErrorMessage as getErrorMessage } from "@/app/lib/apiErrors";

// Shared toast options: disable default icon (sesuai request: "jangan ada icon")
export const TOAST_OPTS = { icon: false } as const;
