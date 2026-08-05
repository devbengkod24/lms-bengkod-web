"use client";
import { getRole } from "@/app/api/general";
import Cookies from "js-cookie";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import HomeDashboardAdmin from "./home-dashboard/Admin";
import HomeDosenAsisten from "./home-dashboard/DosenAsisten";

const HomeDashboardPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState({ role: "" });

  useEffect(() => {
    // Get role from cookie first for initial render
    const roleFromCookie = Cookies.get("user_role");
    if (roleFromCookie) {
      setUserRole({ role: roleFromCookie });
    }

    // Then fetch from API to confirm/override
    const fetchData = async () => {
      try {
        const responseUserRole = await getRole();
        setUserRole(responseUserRole.data);
      } catch (err) {
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // During loading, render based on cookie role (not always Admin)
  if (isLoading) {
    if (userRole.role === "admin" || userRole.role === "superadmin") {
      return <HomeDashboardAdmin userRole={userRole.role} />;
    } else if (userRole.role === "lecture" || userRole.role === "assistant") {
      return <HomeDosenAsisten />;
    }
    // Default fallback if no role yet
    return <HomeDosenAsisten />;
  }

  if (userRole.role === "admin" || userRole.role === "superadmin") {
    return <HomeDashboardAdmin userRole={userRole.role} />;
  } else if (userRole.role === "lecture" || userRole.role === "assistant") {
    return <HomeDosenAsisten />;
  }

  return <div>Role tidak dikenali</div>;
};

export default HomeDashboardPage;
