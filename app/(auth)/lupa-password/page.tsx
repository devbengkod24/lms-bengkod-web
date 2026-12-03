"use client";

import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import React, { useState } from "react";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";
import Link from "next/link";
import { postForgotPassword } from "@/app/api/auth";
import { toast, ToastContainer } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const LupaPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [btnLoading, setBtnLoading] = useState(false);

  const handleForgotPassword = async () => {
    setBtnLoading(true);
    try {
      const response = await postForgotPassword(email);
      toast.success(getApiSuccessMessage(response, "Cek email untuk reset password."));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Email tidak valid."));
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
              <h2 className="font-semibold">Lupa Password</h2>
              <p className="text-neutral3">
                Silakan masukkan alamat email yang terkait dengan akun Anda!
              </p>
            </div>
          </div>
          <form action="">
            <Input
              label="Email"
              type="email"
              name="email"
              placeholder="11120210001@mhs.dinus.ac.id"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Link
              href={"/"}
              className="block mb-8 lg:mb-10 text-neutral3 hover:underline"
            ></Link>
            <Button
              disabled={btnLoading}
              text={
                btnLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                ) : (
                  <span className="text-white font-medium">Kirim Email</span>
                )
              }
              className="w-full"
              onClick={handleForgotPassword}
            />
          </form>
        </div>
      </div>
      <div className="hidden md:block h-screen w-[60%] py-3 pr-3 lg:p-5">
        <div
          className="h-full w-full bg-no-repeat bg-cover bg-center rounded-2xl p-8 lg:p-10 2xl:p-20"
          style={{ backgroundImage: "url('/img/h6-2.png')" }}
        >
          <div className="h-full w-full flex flex-col justify-between backdrop-blur-md bg-white/10 text-neutral6 rounded-xl p-5 2xl:p-10">
            <div className="flex items-center gap-2 font-semibold">
              <div className="w-5 h-0.5 bg-neutral6 rounded-full" />
              <p>Bengkel Koding</p>
              <div className="w-5 h-0.5 bg-neutral6 rounded-full" />
            </div>
            <h1 className="font-bold text-[32px] lg:text-[42px] 2xl:text-6xl 2xl:leading-normal">
              Lupa Password!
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

export default LupaPasswordPage;
