"use client";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";

export type UserRole = "student" | "admin" | "asisten" | "dosen" | "superadmin" | "unknown";

export function useUserRole() {
  const [role, setRole] = useState<UserRole>("unknown");

  useEffect(() => {
    const userRole = Cookies.get("user_role") || "unknown";
    setRole(userRole as UserRole);
  }, []);

  const isStudent = role === "student";
  const isAdminOrAsistenOrDosen = ["admin", "asisten", "dosen"].includes(role);

  return { role, isStudent, isAdminOrAsistenOrDosen };
}

export function isStudentRole(role: string | undefined): boolean {
  return role === "student";
}

export function isAdminOrAsistenRole(role: string | undefined): boolean {
  return ["admin", "asisten", "dosen"].includes(role || "");
}