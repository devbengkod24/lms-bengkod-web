import {
  createAssitant,
  createLecture,
  createStudent,
  deleteAssistant,
  deleteLecture,
  deleteStudent,
  findAssistantData,
  findLectureData,
  findStudentData,
  getAllAssistantData,
  getAllLectureData,
  getAllStudentData,
  updateAssistant,
  updateLecture,
  updateStudent,
} from "@/app/api/manageUser";
import { postImportStudent } from "@/app/api/admin/student";
import {
  deleteUserAdmin,
  getDetailUserAdmin,
  getUserAdmin,
  postUserAdmin,
  putUserAdmin,
} from "@/app/api/superadmin/userAdmin";
import {
  ensureAssistantPrefix,
  stripAssistantPrefix,
} from "@/app/interface/UserManagement";
import { mapAdmin, mapDosen, mapAsisten, mapMahasiswa } from "../utils/userMapping";
import type { UserFormValues, UserListResult, UserPaginationMeta, UserRecord, UserRoleKind } from "../types";

export async function listUsers(
  kind: UserRoleKind,
  search: string,
  page: number,
  limit = 10,
  active?: boolean,
): Promise<UserListResult> {
  let res: { data: unknown; meta?: { pagination?: UserPaginationMeta } };
  let items: UserRecord[] = [];

  if (kind === "admin") {
    const response = await getUserAdmin(encodeURIComponent(search), page, limit);
    res = response;
    items = (response.data ?? []).map(mapAdmin);
  } else if (kind === "dosen") {
    const response = await getAllLectureData(encodeURIComponent(search), page, limit);
    res = response;
    items = (response.data ?? []).map(mapDosen);
  } else if (kind === "asisten") {
    const response = await getAllAssistantData(encodeURIComponent(search), page, limit, active);
    res = response;
    items = (response.data ?? []).map(mapAsisten);
  } else {
    const response = await getAllStudentData(encodeURIComponent(search), page, limit);
    res = response;
    items = (response.data ?? []).map(mapMahasiswa);
  }

  const p = res?.meta?.pagination ?? {
    total: items.length,
    count: items.length,
    per_page: limit,
    current_page: page,
    total_pages: 1,
  };

  return { items, pagination: p };
}

export async function findUser(kind: UserRoleKind, id: string): Promise<UserFormValues> {
  let res: { data: {
    id: number; name: string; email: string; npp?: string; nim?: string;
    identity_code?: string; phone?: string; is_active?: boolean | number;
  } };
  if (kind === "admin") res = await getDetailUserAdmin(id);
  else if (kind === "dosen") res = await findLectureData(id);
  else if (kind === "asisten") res = await findAssistantData(id);
  else res = await findStudentData(id);

  const d = res?.data;
  if (!d || Number(d.id) !== Number(id) || !d.name || !d.email) throw new Error("Detail pengguna tidak valid");
  const rawCode =
    kind === "dosen"
      ? d.npp ?? d.identity_code ?? ""
      : kind === "asisten"
        ? stripAssistantPrefix(d.identity_code ?? d.nim ?? "")
        : kind === "mahasiswa"
          ? d.nim ?? d.identity_code ?? ""
          : d.identity_code ?? "";

  return {
    id: d.id,
    identityCode: rawCode,
    name: d.name ?? "",
    email: d.email ?? "",
    phone: d.phone ?? "",
    password: "",
    confirmPassword: "",
    signature: null,
    isActive: d.is_active === undefined ? true : Boolean(Number(d.is_active) || d.is_active === true),
  };
}

export async function saveUser(
  kind: UserRoleKind,
  values: UserFormValues,
  editId?: number,
) {
  if (kind === "admin") {
    if (editId) {
      return putUserAdmin(
        String(editId),
        values.identityCode,
        values.name,
        values.email,
        values.password,
        values.isActive,
      );
    }
    return postUserAdmin(values.identityCode, values.name, values.email, values.password);
  }

  if (kind === "dosen") {
    const payload = {
      id: editId ?? 0,
      identity_code: values.identityCode,
      name: values.name,
      email: values.email,
      signature: values.signature,
      is_active: values.isActive ? "1" : "0",
      password: values.password,
    };
    return editId ? updateLecture(payload, editId) : createLecture(payload);
  }

  if (kind === "asisten") {
    const payload = {
      id: editId ?? 0,
      identity_code: ensureAssistantPrefix(values.identityCode),
      name: values.name,
      email: values.email,
      phone: values.phone || null,
      is_active: values.isActive,
      password: values.password,
    };
    return editId ? updateAssistant(payload, editId) : createAssitant(payload);
  }

  const payload = {
    id: editId ?? 0,
    identity_code: values.identityCode,
    name: values.name,
    email: values.email,
    is_active: values.isActive,
    password: values.password,
  };
  return editId ? updateStudent(payload, editId) : createStudent(payload);
}

export async function removeUser(kind: UserRoleKind, id: number) {
  if (kind === "admin") return deleteUserAdmin(id);
  if (kind === "dosen") return deleteLecture(id);
  if (kind === "asisten") return deleteAssistant(id);
  return deleteStudent(id);
}

export async function importStudentsExcel(file: File) {
  return postImportStudent(file);
}
