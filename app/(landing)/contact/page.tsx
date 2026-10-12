"use client";
import React, { useRef, useState } from "react";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";
import Image from "next/image";
import ReCAPTCHA from "react-google-recaptcha";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { postContactUs } from "../../api/contactUs";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const ContactPage = () => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");

  // recaptcha
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [isVerified, setIsVerified] = useState(false);
  async function handleCaptchaSubmission(token: string | null) {
    try {
      if (token) {
        setIsVerified(true);
      }
    } catch (e) {
      setIsVerified(false);
    }
  }
  const handleChange = (token: string | null) => {
    handleCaptchaSubmission(token);
  };
  function handleExpired() {
    setIsVerified(false);
  }

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerified) {
      try {
        const response = await postContactUs(name, email, subject, message);
        toast.success(getApiSuccessMessage(response, "Berhasil kirim pesan"));
      } catch (error: any) {
        toast.error(getApiErrorMessage(error, "Gagal kirim pesan"));
      }
    }
  };

  return (
    <div className="z-50 bg-[#f7f9fa]">
      <Header />

      <section
        id="Contact"
        className="max-w-5xl mx-auto px-4 pt-6 pb-16 md:px-16 md:pt-10 md:pb-24"
      >
        {/* Header — konsisten sama pola section lain: badge + heading gradient + deskripsi */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center gap-2 text-blue-600 font-semibold text-xs md:text-sm mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            Hubungi Kami
          </div>
          <h2 className="font-bold text-2xl md:text-4xl text-slate-900 leading-tight tracking-tight mb-3">
            Ada yang Ingin{" "}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: "linear-gradient(95deg, #1D4ED8 10%, #0891B2 90%)" }}
            >
              Ditanyakan
            </span>
            ?
          </h2>
          <p className="text-slate-500 text-sm md:text-base max-w-md mx-auto">
            Tim kami siap membantu. Isi form di bawah dan kami akan segera merespon pesanmu.
          </p>
        </div>

        {/* Card wrapper — konsisten sama card putih yang dipakai section FAQ/Course */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 md:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-center">
            <form onSubmit={handlePost} className="w-full">
              <Input
                label="Nama"
                type="text"
                name="name"
                placeholder="Nama Anda"
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                name="email"
                placeholder="Email Anda"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Subject"
                type="text"
                name="subject"
                placeholder="Judul"
                onChange={(e) => setSubject(e.target.value)}
                required
              />
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Pesan
                </label>
                <textarea
                  name="message"
                  rows={5}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-colors"
                  placeholder="Tulis pesanmu di sini..."
                  onChange={(e) => setMessage(e.target.value)}
                  required
                ></textarea>
              </div>

              {/* Wrapper recaptcha: scale dikit di layar sangat kecil (<340px)
                 biar nggak overflow, origin kiri biar nggak geser dari alignment form */}
              <div className="overflow-hidden">
                <div className="origin-left scale-[0.85] sm:scale-100 mt-4">
                  <ReCAPTCHA
                    sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""}
                    ref={recaptchaRef}
                    onChange={handleChange}
                    onExpired={handleExpired}
                  />
                </div>
              </div>

              {isVerified ? (
                <Button text="Kirim" className="mt-6 w-full" type="submit" />
              ) : (
                <Button
                  text="Kirim"
                  className="mt-6 w-full hover:bg-primary2 transition-all duration-200 text-center bg-primary1 text-white font-semibold text-sm" 
                  theme="tertiary"
                  disabled
                />
              )}
            </form>

            <div className="w-full overflow-hidden rounded-xl hidden lg:block">
              <Image
                src={"/img/h6-3.png"}
                alt="Contact Us"
                width={400}
                height={400}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <ToastContainer />
    </div>
  );
};

export default ContactPage;