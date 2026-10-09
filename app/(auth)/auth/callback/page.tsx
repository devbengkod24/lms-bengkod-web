"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Cookies from "js-cookie";
import { LOGIN_NEXT_KEY, loginRedirect } from "@/app/lib/safeNext";

const CallbackPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const token = searchParams.get("token");
    const success = searchParams.get("success");
    const user_role = searchParams.get("user_role");
    // Diisi/dikosongkan tombol Google di /masuk setiap login, jadi tidak perlu dihapus di sini
    const next = sessionStorage.getItem(LOGIN_NEXT_KEY);

    // for user role path
    const roleToPath = {
      student: "/dashboard/student",
      assistant: "/dashboard/asisten",
      lecture: "/dashboard/dosen",
      admin: "/dashboard/admin",
      superadmin: "/dashboard/superadmin",
    };

    if (success === "true" && token && user_role) {
      // Save the token in cookies
      Cookies.set("access_token", token);
      Cookies.set("user_role", user_role);
      // Datang dari link enroll: lanjutkan ke halaman enroll seperti login email
      if (user_role === "student" && Cookies.get("enrypted_enroll_token")) {
        router.push("/dashboard/student/enroll");
        return;
      }
      // Redirect to dashboard or other page
      const path = roleToPath[user_role as keyof typeof roleToPath] || "/";
      router.push(loginRedirect(next, path));
    } else {
      // Handle login failure or missing token
      router.push("/masuk?error=true&message=akun_tidak_terdaftar");
    }
  }, [searchParams, router]);

  return (
    <div className="flex items-center justify-center h-screen">
      <p>Redirecting...</p>
    </div>
  );
};

export default function PageWrapper() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CallbackPage />
    </Suspense>
  );
}
