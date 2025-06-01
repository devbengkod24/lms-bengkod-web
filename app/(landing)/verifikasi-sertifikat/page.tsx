"use client";
import type React from "react";
import { useState } from "react";
import Header from "../../component/general/Header";
import Footer from "../../component/general/Footer";
import Image from "next/image";
import { checkCertificate } from "../../api/certificate";

const CertificateVerificationPage = () => {
  const [certificateCode, setCertificateCode] = useState("");
  const [isVerifyLoading, setIsVerifyLoading] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    id: string;
    identity_code: string;
    name: string;
    email: string;
    image: string;
    certificate: {
      code_certificate: string;
      created_at: string;
    };
    course: {
      title: string;
    };
  }>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (certificateCode) => {
    setIsVerifyLoading(true);
    try {
      const response = await checkCertificate(certificateCode);
      setVerificationResult(response.data);
    } catch (error) {
      console.log(error);
      if (
        error.status === 404 &&
        error.data.error === "Certificate code is not valid."
      ) {
        setError("Kode sertifikat tidak valid.");
      }
    }

    setIsVerifyLoading(false);
  };

  return (
    <div className="bg-[#f7f9fa] z-50">
      <Header />

      <main className="w-full px-5 md:px-4 py-4 min-h-screen">
        {/* <article
          className="max-w-5xl bg-primary1 text-white rounded-xl p-6 2xl:p-10 mx-auto my-10 bg-no-repeat bg-cover"
          style={{ backgroundImage: "url('/img/h6-large.png')" }}
        >
          <div className="flex flex-col md:flex-row gap-6 md:gap-10">
            <div className="min-w-max p-4 bg-white bg-opacity-80 gap-2 rounded-md h-max w-max">
              <Image
                src={"/logo/bengkelkoding-text.png"}
                alt="Bengkod"
                width={150}
                height={150}
              />
            </div>
            <p className="text-sm md:text-base">
              Verifikasi sertifikat Bengkel Koding untuk memastikan keaslian
              sertifikat yang diterbitkan oleh{" "}
              <i>
                Program Studi Teknik Informatika Universitas Dian Nuswantoro
              </i>
              . Masukkan kode sertifikat yang tertera pada sertifikat untuk
              melakukan verifikasi.
            </p>
          </div>
        </article> */}

        <article className="max-w-3xl mx-auto mb-10 lg:mb-20">
          <div className="pb-10 text-center">
            <h2 className="font-bold bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent text-center">
              Verifikasi Sertifikat
            </h2>
            <p className="text-neutral2">
              Masukkan kode sertifikat untuk memverifikasi keaslian
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 md:p-8">
            <div className="space-y-2">
              <label
                htmlFor="certificate-code"
                className="block text-sm font-medium text-neutral2"
              >
                Kode Sertifikat
              </label>
              <div className="flex">
                <input
                  type="text"
                  id="certificate-code"
                  value={certificateCode}
                  onChange={(e) => setCertificateCode(e.target.value)}
                  placeholder="Contoh: CERT-123456"
                  className="flex-1 rounded-l-lg border border-gray-300 px-4 py-2 focus:border-primary1 focus:outline-none focus:ring-1 focus:ring-primary1"
                />
                <button
                  onClick={() => handleVerify(certificateCode)}
                  disabled={isVerifyLoading}
                  className="rounded-r-lg bg-primary1 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-70"
                >
                  {isVerifyLoading ? (
                    <div className="flex items-center">
                      <svg
                        className="h-4 w-4 animate-spin mr-2"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Memverifikasi...
                    </div>
                  ) : (
                    "Verifikasi"
                  )}
                </button>
              </div>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>

            {!error && verificationResult && (
              <div className="mt-8 border-t pt-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="w-full md:w-1/3">
                    <div className="w-full max-h-72 overflow-hidden rounded-lg">
                      <Image
                        src={verificationResult.image || "/placeholder.svg"}
                        alt={verificationResult.name}
                        width={300}
                        height={300}
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="w-full md:w-2/3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                      <div className="flex items-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-5 h-5 text-green-500 mr-2"
                        >
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                          <polyline points="22 4 12 14.01 9 11.01"></polyline>
                        </svg>
                        <span className="text-green-700 font-medium">
                          Sertifikat Valid
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold">
                      {verificationResult.name}
                    </h3>
                    <p className="text-neutral2">
                      {verificationResult.identity_code}
                    </p>

                    <div className="mt-4 space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        <div className="text-neutral2 text-sm">Kursus</div>
                        <div className="col-span-2 font-medium">
                          {verificationResult.course.title}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="text-neutral2 text-sm">
                          Tanggal Terbit
                        </div>
                        <div className="col-span-2 font-medium">
                          {verificationResult.certificate.created_at}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="text-neutral2 text-sm">
                          ID Sertifikat
                        </div>
                        <div className="col-span-2 font-medium">
                          {verificationResult.certificate.code_certificate}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
};

export default CertificateVerificationPage;
