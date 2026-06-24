"use client";

import Image from "next/image";
import React, { useState } from "react";
import Input from "../../../component/general/Input";
import Button from "../../../component/general/Button";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { postPublicRegister } from "../../../api/auth";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";

const DaftarPage = () => {
  const router = useRouter();
  const params = useParams<{ secret: string }>();

  // Validasi secret dari URL path. Hanya render form kalau cocok dengan env.
  // Lihat V3-Auth-Register-API §2 — endpoint tersembunyi, hanya yang tahu secret bisa daftar.
  const expectedSecret = process.env.NEXT_PUBLIC_REGISTER_SECRET;
  const isValidSecret =
    typeof expectedSecret === "string" &&
    expectedSecret.length > 0 &&
    params?.secret === expectedSecret;

  const [identityCode, setIdentityCode] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [isBtnLoading, setIsBtnLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== passwordConfirmation) {
      toast.error("Konfirmasi password tidak cocok");
      return;
    }

    if (password.length < 8) {
      toast.error("Password minimal 8 karakter");
      return;
    }

    setIsBtnLoading(true);

    try {
      // BE shape: { data: { id, name, email, role }, token, meta: { status_code, success, message } }
      const response: any = await postPublicRegister({
        identity_code: identityCode,
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      const token = response?.token;
      const role = response?.data?.role;
      const success = response?.meta?.success;

      if (success && token) {
        Cookies.set("access_token", token);
        Cookies.set("user_role", role || "student");

        toast.success("Berhasil Daftar! Mengalihkan ke dashboard...");
        router.push("/dashboard/student");
      } else {
        toast.error(response?.meta?.message || "Gagal mendaftar");
      }
    } catch (error: any) {
      const message =
        error?.data?.meta?.message ||
        error?.data?.message ||
        "Gagal mendaftar. Silakan periksa kembali data Anda.";
      toast.error(message);
    } finally {
      setIsBtnLoading(false);
    }
  };

  // Secret tidak valid: tampil halaman "tidak ditemukan" (generic, tanpa bocorin detail).
  if (!isValidSecret) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-neutral5 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm p-8 text-center">
          <div className="bg-[#F0F5FE] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="28"
              width="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1E3A8A"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-neutral1 mb-1">
            Halaman tidak ditemukan
          </h2>
          <p className="text-sm text-neutral3 mb-5">
            Tautan yang kamu buka tidak valid atau sudah tidak berlaku.
          </p>
          <Link
            href="/"
            className="inline-block bg-primary1 hover:bg-primary2 text-white px-5 py-2 rounded-lg text-sm font-medium transition-all"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen w-full flex">
        <div className="h-screen mx-auto md:w-[40%] lg:p-5 flex items-center">
          <div className="max-w-96 px-4 lg:px-0 mx-auto w-full">
            <div>
              <Link href={"/"}>
                <Image
                  src={"/logo/bengkelkoding-text.png"}
                  alt="Bengkel Koding"
                  width={150}
                  height={150}
                  className="mx-auto"
                />
              </Link>
              <div className="mt-8 mb-4 lg:mt-10 lg:mb-6">
                <h2 className="font-semibold">Daftar</h2>
                <p className="text-neutral3">
                  Buat akun baru untuk mulai mengakses Bengkel Koding.
                </p>
              </div>
            </div>
            <form onSubmit={handleRegister}>
              {/* Honeypot anti-bot: visible di DOM untuk bot, tapi off-screen untuk user.
                  Field ini TIDAK di-bind ke state manapun sehingga tidak ikut terkirim
                  saat submit. Bot yang auto-fill semua field akan memicu 422. */}
              <div
                style={{ position: "absolute", left: "-9999px" }}
                aria-hidden="true"
              >
                <label htmlFor="honeypot">Jangan diisi</label>
                <input
                  type="text"
                  id="honeypot"
                  name="honeypot"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <Input
                label="Nomor Induk (NISN / NIM)"
                type="text"
                name="identity_code"
                placeholder="Contoh: NISN24001"
                value={identityCode}
                onChange={(e) => setIdentityCode(e.target.value)}
                required
              />
              <Input
                label="Nama Lengkap"
                type="text"
                name="name"
                placeholder="Nama sesuai identitas"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                name="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                name="password"
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                label="Konfirmasi Password"
                type="password"
                name="password_confirmation"
                placeholder="Ulangi password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
              />
              <Button
                type="submit"
                text={isBtnLoading ? "Loading..." : "Daftar"}
                className="w-full"
                disabled={isBtnLoading}
              />
            </form>

            <p className="text-sm text-neutral3 text-center mt-6">
              Sudah punya akun?{" "}
              <Link
                href="/masuk"
                className="text-primary1 font-medium hover:underline"
              >
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
        <div className="hidden md:block h-screen w-[60%] py-3 pr-3 lg:p-5">
          <div
            className="h-full w-full bg-no-repeat bg-cover bg-center rounded-2xl p-8 lg:p-10 2xl:p-20"
            style={{ backgroundImage: "url('/img/h6-1.png')" }}
          >
            <div className="h-full w-full flex flex-col justify-between backdrop-blur-md bg-white/10 text-neutral6 rounded-xl p-5 2xl:p-10">
              <div className="flex items-center gap-2 font-semibold">
                <div className="w-5 h-0.5 bg-neutral6 rounded-full" />
                <p>Bengkel Koding</p>
                <div className="w-5 h-0.5 bg-neutral6 rounded-full" />
              </div>
              <h1 className="font-bold text-[32px] lg:text-[42px] 2xl:text-6xl 2xl:leading-normal">
                Bergabung sebagai Pembelajar Luar ✨
              </h1>
              <p>
                Akses kursus dan kelas yang tersedia di Bengkel Koding dengan
                akun baru Anda.
              </p>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </>
  );
};

export default DaftarPage;