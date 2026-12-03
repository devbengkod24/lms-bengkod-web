"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { login } from "../../api/auth";
import { LoginResponse } from "@/features/shared/types/auth";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { LOGIN_NEXT_KEY, loginRedirect } from "@/app/lib/safeNext";
import { getAlumniPortalUrl } from "@/features/landing/types/alumniLanding";

const LOGIN_WITH_GOOGLE: string =
  process.env.NEXT_PUBLIC_API_LOGIN_WITH_GOOGLE || "";

const MasukPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isBtnLoading, setIsBtnLoading] = useState(false);

  const roleToPath = {
    student: "/dashboard/student",
    assistant: "/dashboard/asisten",
    lecture: "/dashboard/dosen",
    admin: "/dashboard/admin",
    superadmin: "/dashboard/superadmin",
    alumni: "/dashboard/alumni",
  };

  const router = useRouter();
  const tokenEnroll = Cookies.get("enrypted_enroll_token");

  // Gagal login Google dikembalikan ke sini dengan ?error=true&message=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") !== "true") return;
    toast.error(
      params.get("message") === "akun_tidak_terdaftar"
        ? "Akun Google ini belum terdaftar di Bengkel Koding."
        : "Login dengan Google gagal. Silakan coba lagi.",
      { toastId: "login-google-error" },
    );
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBtnLoading(true);
    try {
      const response: LoginResponse = await login(email, password);
      if (response.meta.success) {
        toast.success(getApiSuccessMessage(response, "Berhasil Masuk!"));
        Cookies.set("access_token", response.token);
        Cookies.set("user_role", response.data.role);
        if (tokenEnroll && response.data.role === "student") {
          router.push("/dashboard/student/enroll");
          return;
        }
        const path = roleToPath[response.data.role as keyof typeof roleToPath] || "/";
        router.push(loginRedirect(new URLSearchParams(window.location.search).get("next"), path));
      } else {
        toast.error(getApiErrorMessage(response, response.meta.message || "Gagal Masuk"));
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal Masuk. Email atau Password Anda Salah!"));
    } finally {
      setIsBtnLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen w-full flex overflow-hidden">

        {/* LEFT: Form */}
        <div className="w-full md:w-[45%] flex flex-col justify-center min-h-screen overflow-y-auto px-6 py-6 lg:px-12">
          <div className="max-w-[20rem] w-full mx-auto">

            {/* Logo */}
            <Link href="/" className="flex justify-center mb-4">
              <Image
                src="/logo/bengkelkoding-text.png"
                alt="Bengkel Koding"
                width={125}
                height={125}
              />
            </Link>

            {/* Heading */}
            <div className="mb-3.5">
              <h2 className="font-bold text-xl text-neutral1 mb-1">Masuk</h2>
              <p className="text-neutral3 text-sm leading-relaxed">
                Siap Meningkatkan Diri, dan Siap Berkembang? Ayo Masuk!
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="flex flex-col gap-0">
              <Input
                label="Email"
                type="email"
                name="email"
                placeholder="11120210001@mhs.dinus.ac.id"
                required
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Password"
                type="password"
                name="password"
                placeholder="Input password anda"
                required
                onChange={(e) => setPassword(e.target.value)}
              />

              <Link
                href="/lupa-password"
                className="text-sm text-neutral3 hover:text-primary1 hover:underline -mt-1 mb-8 w-fit"
              >
                Lupa password?
              </Link>

              <Button
                type="submit"
                text={isBtnLoading ? "Loading..." : "Masuk"}
                className="w-full"
                disabled={isBtnLoading}
              />
            </form>

            {/* Info box */}
            <div className="mt-3.5 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3">
              <svg
                className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-blue-800 mb-0.5">Baru bergabung?</p>
                <p className="text-xs text-blue-600 leading-relaxed">
                  Baca panduan{" "}
                  <Link
                    href="/info/Panduan Pemilihan Kelas Mata Kuliah Bimbingan Karir Semester Genap TA 2024_2025.pdf"
                    className="underline font-semibold hover:text-blue-800"
                  >
                    cara masuk kelas
                  </Link>{" "}
                  untuk memulai pembelajaran Anda.
                </p>
              </div>
            </div>

            {/* Alumni portal redirect card */}
            <div className="mt-2.5 p-3 bg-[#F5F7FF] border border-[#DBEAFE] rounded-xl flex items-start gap-3">
              <svg
                className="w-4 h-4 text-[#1E40AF] mt-0.5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-[#1E3A8A] mb-0.5">
                  Purna-Tugas Asisten Lab?
                </p>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Masuk atau klaim akun di{" "}
                  <a
                    href={`${getAlumniPortalUrl()}/login`}
                    className="underline font-semibold text-[#1E40AF] hover:text-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded"
                  >
                    Portal Alumni Bengkel Koding
                  </a>
                  .
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 my-3.5">
              <div className="flex-1 h-px bg-gray-200 rounded-full" />
              <p className="text-xs text-neutral3 font-medium">atau</p>
              <div className="flex-1 h-px bg-gray-200 rounded-full" />
            </div>

            {/* Google login */}
            <Link
              href={LOGIN_WITH_GOOGLE}
              onClick={() => {
                // Divalidasi saat dibaca di /auth/callback
                const next = new URLSearchParams(window.location.search).get("next");
                if (next) sessionStorage.setItem(LOGIN_NEXT_KEY, next);
                else sessionStorage.removeItem(LOGIN_NEXT_KEY);
              }}
              className="w-full flex items-center justify-center gap-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-neutral1 font-semibold text-sm px-5 py-2.5 rounded-xl transition-all duration-200 shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 flex-shrink-0">
                <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
              </svg>
              Login with Google
            </Link>

          </div>
        </div>

        {/* RIGHT: Illustration */}
        <div className="hidden md:block md:w-[55%] h-screen p-4 lg:p-5 flex-shrink-0">
          <div
            className="h-full w-full bg-no-repeat bg-cover bg-center rounded-2xl overflow-hidden relative"
            style={{ backgroundImage: "url('/img/h6-1.png')" }}
          >
            {/* Gradient tipis hanya di area teks bawah & sedikit di atas, bukan menutupi
               seluruh foto. Kontras teks didapat dari pemilihan/crop foto, gradient ini
               cuma "pengaman" tipis agar teks tetap terbaca di foto apa pun. */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/10" />

            <div className="relative z-10 h-full flex flex-col justify-between p-7 lg:p-9 2xl:p-11 text-white">
              {/* Label kecil di pojok atas */}
              <div className="flex items-center gap-2 font-semibold text-white/90 text-sm">
                <div className="w-5 h-px bg-white/80 rounded-full" />
                Bengkel Koding
                <div className="w-5 h-px bg-white/80 rounded-full" />
              </div>

              {/* Headline & body terkunci di bawah, sesuai pola nama+caption pada referensi */}
              <div className="max-w-lg">
                <h1 className="font-bold text-xl lg:text-2xl 2xl:text-3xl leading-tight mb-2.5">
                  Tingkatkan Kemampuan Koding<br />
                  bersama Bengkel Koding&nbsp;✨<br />
                  
                </h1>
                <p className="text-white/80 text-sm leading-relaxed">
                  Lebih dari <strong className="text-white">1000+</strong> mahasiswa telah bergabung
                  dengan kami dan sukses meningkatkan keterampilan mereka.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
      <ToastContainer />
    </>
  );
};

export default MasukPage;