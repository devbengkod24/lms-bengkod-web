import { logout } from "@/app/api/auth";
import { getProfile } from "@/app/api/general";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { toast } from "react-toastify";

interface ProfileEnvelope {
  data?: { name?: string; email?: string; image?: string; role?: string };
}

/**
 * `logout()` (app/api/auth.ts) tidak pernah melempar: cookie sesi selalu
 * dibersihkan di `finally` dan dialihkan ke "/masuk". Redirect ke "/" di sini
 * mengikuti perilaku pemanggil legacy (student Aside). try/catch tetap dipakai
 * untuk error tak terduga di luar `logout()` itu sendiri (mis. storage/toast).
 */
export async function logoutAndRedirect(): Promise<void> {
  try {
    await logout();
    window.location.href = "/";
  } catch (error) {
    toast.error(getApiErrorMessage(error, "Logout failed"));
  }
}

/**
 * `getProfile()` mengembalikan envelope BE `{ data, meta }` (lihat
 * app/api/general.ts + pemakaian `.data` pada features/admin/components/Nav.tsx),
 * meski ditandai `Promise<AxiosResponse>` di legacy. Dipetakan ke bentuk ringkas
 * yang dipakai header DashboardShell.
 */
export async function fetchProfile(): Promise<{ name: string; email: string; image: string; role: string }> {
  const response = (await getProfile()) as unknown as ProfileEnvelope;
  const data = response?.data ?? {};
  return {
    name: data.name ?? "",
    email: data.email ?? "",
    image: data.image ?? "",
    role: data.role ?? "",
  };
}
