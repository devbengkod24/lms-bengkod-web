"use client";

import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { postChangePassword } from "@/app/api/auth";
import { toast, ToastContainer } from "react-toastify";
import { Suspense } from "react";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const ResetPasswordForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [btnLoading, setBtnLoading] = useState(false);

  useEffect(() => {
    const t = searchParams.get("token");
    const e = searchParams.get("email");

    if (!t || !e) {
      router.push("/masuk");
      return;
    }

    setToken(t);
    setEmail(e);
  }, [searchParams, router]);

  const handleChangePassword = async () => {
    if (!token || !email) return;
    setBtnLoading(true);
    try {
      const response = await postChangePassword(email, token, password, passwordConfirmation);
      toast.success(
        getApiSuccessMessage(response, "Password berhasil diubah. Mengalihkan ke halaman masuk dalam 3 detik...")
      );
      setTimeout(() => {
        router.push("/masuk");
      }, 3000);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Terjadi kesalahan"));
    }
    setBtnLoading(false);
  };

  if (!token || !email) return null; // jangan render form sebelum client mount

  return (
    <div className="min-h-screen w-full flex">
      <div className="h-screen mx-auto md:w-[40%] lg:p-5 flex items-center">
        <div className="max-w-96 px-4 lg:px-0 mx-auto">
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
              <h2 className="font-semibold">Reset Password</h2>
              <p className="text-neutral3">
                Silakan masukkan kata sandi baru Anda!
              </p>
            </div>
          </div>
          <form action="">
            <Input
              label="Password Baru"
              type="password"
              name="password"
              placeholder="Input password anda"
              required
              onChange={(e) => setPassword(e.target.value)}
            />
            <Input
              label="Konfirmasi Password Baru"
              type="password"
              name="konfirmasiPassword"
              placeholder="Input password anda"
              required
              onChange={(e) => setPasswordConfirmation(e.target.value)}
            />
            <Button
              disabled={btnLoading}
              text={
                btnLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                ) : (
                  <span className="text-white font-medium">Ubah Password</span>
                )
              }
              className="w-full"
              onClick={handleChangePassword}
            />
          </form>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

const ResetPasswordPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
};

export default ResetPasswordPage;
