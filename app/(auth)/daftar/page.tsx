"use client";

import Image from "next/image";
import React, { useState } from "react";
import Input from "../../component/general/Input";
import Button from "../../component/general/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { postPublicRegister } from "../../api/auth";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";

const DaftarPage = () => {
  const router = useRouter();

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