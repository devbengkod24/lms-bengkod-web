import { putProfile, putProfilePhone } from "@/app/api/auth";
import { getProfile } from "@/app/api/general";
import type { UserProfile } from "../types";

export async function fetchUserProfile(): Promise<UserProfile> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await getProfile();
  const d = res?.data ?? {};
  return {
    id: d.id ?? 0,
    identityCode: d.identity_code ?? "",
    name: d.name ?? "",
    email: d.email ?? "",
    phone: d.phone ?? null,
    role: d.role ?? "",
    image: d.image ?? "",
  };
}

export async function updateUserPassword(
  oldPassword: string,
  newPassword: string,
  retypePassword: string,
) {
  return putProfile(oldPassword, newPassword, retypePassword);
}

export async function updateAssistantPhone(phone: string | null) {
  return putProfilePhone(phone);
}
