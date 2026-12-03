"use client";
import type React from "react";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import { checkCertificateV3 } from "../../api/certificate";

interface V3VerifyResult {
  is_valid: boolean;
  student_name: string;
  path_name: string;
  issued_at: string;
  expires_at: string | null;
}

const CertificateVerificationContent = () => {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [certificateCode, setCertificateCode] = useState(initialCode);
  const [isVerifyLoading, setIsVerifyLoading] = useState(false);
  const [verificationResult, setVerificationResult] =
    useState<V3VerifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Auto-verify kalau ada code di URL
  useEffect(() => {
    if (initialCode) {
      handleVerify(initialCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVerify = async (code: string) => {
    if (!code.trim()) {
      setError("Mohon masukkan kode sertifikat.");
      return;
    }
    setIsVerifyLoading(true);
    setError(null);
    setVerificationResult(null);
    try {
      const response = await checkCertificateV3(code);
      const res = response as any;
      setVerificationResult(res.data ?? null);
    } catch (err: any) {
      const status = err?.status ?? err?.response?.status;
      if (status === 404) {
        setError("Kode sertifikat tidak ditemukan.");
      } else if (status === 403) {
        setError("Sertifikat sudah kedaluwarsa.");
      } else if (status === 422) {
        setError("Format kode sertifikat tidak valid. Contoh: DINUS-ABCDEFGHIJKLMNO");
      } else if (status === 429) {
        setError("Terlalu banyak percobaan. Silakan coba lagi nanti.");
      } else {
        setError("Gagal memverifikasi sertifikat. Silakan coba lagi.");
      }
    }
    setIsVerifyLoading(false);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="bg-[#f7f9fa] z-50">
      <Header />

      <main className="w-full px-5 md:px-4 py-4 min-h-screen">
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
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleVerify(certificateCode);
                  }}
                  placeholder="Contoh: DINUS-ABCDEFGHIJKLMNO"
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

            {verificationResult && (
              <div className="mt-8 border-t pt-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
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

                <h3 className="text-xl font-semibold text-neutral1 mb-6">
                  {verificationResult.student_name}
                </h3>

                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-neutral2 text-sm">Learning Path</div>
                    <div className="col-span-2 font-medium">
                      {verificationResult.path_name}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-neutral2 text-sm">Tanggal Terbit</div>
                    <div className="col-span-2 font-medium">
                      {formatDate(verificationResult.issued_at)}
                    </div>
                  </div>
                  {verificationResult.expires_at && (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-neutral2 text-sm">
                        Berlaku Hingga
                      </div>
                      <div className="col-span-2 font-medium">
                        {formatDate(verificationResult.expires_at)}
                      </div>
                    </div>
                  )}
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

const CertificateVerificationPage = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f9fa]"><div className="animate-pulse p-8 text-center">Memuat...</div></div>}>
      <CertificateVerificationContent />
    </Suspense>
  );
};

export default CertificateVerificationPage;