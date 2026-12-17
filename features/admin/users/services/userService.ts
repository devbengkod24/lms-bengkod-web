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
  getAssistantIdentityCode,
  stripAssistantPrefix,
  type AdminData,
  type AssistantData,
  type DosenData,
  type StudentData,
} from "@/app/interface/UserManagement";
import type { UserFormValues, UserListResult, UserRecord, UserRoleKind } from "../types";

function mapAdmin(item: AdminData & { created_at?: string | null }): UserRecord {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    identityCode: item.identity_code ?? "",
    isActive: Boolean(item.is_active),
    createdAt: item.created_at ?? null,
  };
}

function mapDosen(item: DosenData): UserRecord {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    identityCode: item.npp ?? "",
    isActive: Boolean(item.is_active),
  };
}

function mapAsisten(item: AssistantData): UserRecord {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    identityCode: getAssistantIdentityCode(item),
    phone: item.phone ?? null,
    isActive: Boolean(item.is_active),
    activeClassrooms: item.active_classrooms ?? [],
    activeStudentsCount: item.active_students_count ?? 0,
  };
}

function mapMahasiswa(item: StudentData): UserRecord {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    identityCode: item.nim ?? "",
    isActive: Boolean(item.is_active),
  };
}

export async function listUsers(
  kind: UserRoleKind,
  search: string,
  page: number,
  limit = 10,
): Promise<UserListResult> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let res: any;
  let items: UserRecord[] = [];

  if (kind === "admin") {
    res = await getUserAdmin(search, page, limit);
    items = (res?.data ?? []).map(mapAdmin);
  } else if (kind === "dosen") {
    res = await getAllLectureData(search, page, limit);
    items = (res?.data ?? []).map(mapDosen);
  } else if (kind === "asisten") {
    res = await getAllAssistantData(search, page, limit);
    items = (res?.data ?? []).map(mapAsisten);
  } else {
    res = await getAllStudentData(search, page, limit);
    items = (res?.data ?? []).map(mapMahasiswa);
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let res: any;
  if (kind === "admin") res = await getDetailUserAdmin(id);
  else if (kind === "dosen") res = await findLectureData(id);
  else if (kind === "asisten") res = await findAssistantData(id);
  else res = await findStudentData(id);

  const d = res?.data ?? {};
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
