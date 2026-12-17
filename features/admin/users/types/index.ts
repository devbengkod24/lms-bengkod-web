export type UserRoleKind = "admin" | "dosen" | "asisten" | "mahasiswa";
export type UserStatusFilter = "all" | "active" | "inactive";

export interface UserClassroomBadge {
  id: number;
  name: string;
}

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  identityCode: string;
  isActive: boolean;
  createdAt?: string | null;
  phone?: string | null;
  activeClassrooms?: UserClassroomBadge[];
  activeStudentsCount?: number;
}

export interface UserPaginationMeta {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}

export interface UserListResult {
  items: UserRecord[];
  pagination: UserPaginationMeta;
}

export interface UserFormValues {
  id?: number;
  identityCode: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  signature: File | null;
  isActive: boolean;
}
