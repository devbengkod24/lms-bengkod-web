import {
  getAssistantIdentityCode,
  type AdminData,
  type AssistantData,
  type DosenData,
  type StudentData,
} from "@/app/interface/UserManagement";
import type { UserRecord } from "../types";

export function mapAdmin(item: AdminData & { created_at?: string | null }): UserRecord {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    identityCode: item.identity_code ?? "",
    isActive: Number(item.is_active) === 1,
    createdAt: item.created_at ?? null,
  };
}

export function mapDosen(item: DosenData): UserRecord {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    identityCode: item.npp ?? "",
    isActive: Number(item.is_active) === 1,
  };
}

export function mapAsisten(item: AssistantData): UserRecord {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    identityCode: getAssistantIdentityCode(item),
    phone: item.phone ?? null,
    isActive: Number(item.is_active) === 1,
    activeClassrooms: item.active_classrooms ?? [],
    activeStudentsCount: item.active_students_count ?? 0,
  };
}

export function mapMahasiswa(item: StudentData): UserRecord {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    identityCode: item.nim ?? "",
    isActive: Number(item.is_active) === 1,
  };
}
