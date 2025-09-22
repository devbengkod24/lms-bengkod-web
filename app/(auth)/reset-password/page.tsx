"use client";

import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import React from "react";
import Input from "../../component/general/Input";
import Button from "../../component/general/Button";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { postChangePassword } from "@/app/api/auth";
import { toast, ToastContainer } from "react-toastify";

const ResetPasswordPage = () => {
  const route = useRouter();

  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  if (!token || !email) {
    route.push("/masuk");
  }

  const [password, setPassword] = React.useState("");
  const [passwordConfirmation, setPasswordConfirmation] = React.useState("");
  const [btnLoading, setBtnLoading] = React.useState(false);

  const HandleChangePassword = async () => {
    setBtnLoading(true);
    try {
      await postChangePassword(email, token, password, passwordConfirmation);
      toast.success(
        "Password berhasil diubah. Mengalihkan ke halaman masuk dalam 3 detik..."
      );
      setTimeout(() => {
        route.push("/masuk");
      }, 3000); // 3 detik
    } catch (error) {
      toast.error(error.data.error);
    }
    setBtnLoading(false);
  };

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
            <Link
              href={"/"}
              className="block mb-8 lg:mb-10 text-neutral3 hover:underline"
            >
              <p></p>
            </Link>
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
              onClick={HandleChangePassword}
            />
          </form>
        </div>
      </div>
      <div className="hidden md:block h-screen w-[60%] py-3 pr-3 lg:p-5">
        <div
          className="h-full w-full bg-no-repeat bg-cover bg-center rounded-2xl p-8 lg:p-10 2xl:p-20"
          style={{ backgroundImage: "url('/img/h6-3.png')" }}
        >
          <div className="h-full w-full flex flex-col justify-between backdrop-blur-md bg-white/10 text-neutral6 rounded-xl p-5 2xl:p-10">
            <div className="flex items-center gap-2 font-semibold">
              <div className="w-5 h-0.5 bg-neutral6 rounded-full" />
              <p>Bengkel Koding</p>
              <div className="w-5 h-0.5 bg-neutral6 rounded-full" />
            </div>
            <h1 className="font-bold text-[32px] lg:text-[42px] 2xl:text-6xl 2xl:leading-normal">
              Reset Password!
            </h1>
            <p>
              Hubungi kami jika anda mengalami kesulitan{" "}
              <strong>bengkelkodingudinus@gmail.com</strong>
            </p>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default ResetPasswordPage;
