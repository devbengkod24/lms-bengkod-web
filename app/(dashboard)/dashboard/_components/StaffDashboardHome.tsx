"use client";
import { getRole } from "@/app/api/general";
import Cookies from "js-cookie";
import { useEffect, useRef, useState } from "react";
import { AdminDashboardContent } from "@/features/admin/dashboard";
import TeachingDashboardHome from "./TeachingDashboardHome";

export default function StaffDashboardHome() {
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState({ role: "" });
  const roleRequest = useRef<ReturnType<typeof getRole> | null>(null);

  useEffect(() => {
    // Get role from cookie first for initial render
    const roleFromCookie = Cookies.get("user_role");
    if (roleFromCookie) {
      setUserRole({ role: roleFromCookie });
    }

    // Then fetch from API to confirm/override
    const fetchData = async () => {
      try {
        roleRequest.current ??= getRole();
        const responseUserRole = await roleRequest.current;
        setUserRole(responseUserRole.data);
      } catch {
        // Keep the initial cookie role if the API is unavailable.
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (userRole.role === "admin" || userRole.role === "superadmin") {
    return <AdminDashboardContent key={userRole.role} userRole={userRole.role} />;
  } else if (userRole.role === "lecture" || userRole.role === "assistant") {
    return <TeachingDashboardHome />;
  }

  return isLoading ? null : <div>Role tidak dikenali</div>;
}
