"use client";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import React, { useEffect, useState, useCallback } from "react";
import { timeNow } from "@/app/lib/timeNow";
import { getAllCertificateV3 } from "@/app/api/student/course";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const CertificateDetailPage = () => {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const certId = Number(params?.id);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [certificate, setCertificate] = useState(null);
  const [copied, setCopied] = useState(false);

  const today = timeNow();

  const fetchCertificate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getAllCertificateV3("", 1, 100);
      const list = response.data ?? [];
      const found = list.find((c) => c.id === certId);
      if (found) {
        setCertificate(found);
        setError(null);
      } else {
        setError("Sertifikat tidak ditemukan");
      }
    } catch (err) {
      setError("Gagal memuat data sertifikat");
    }
    setIsLoading(false);
  }, [certId]);

  useEffect(() => {
    if (certId) {
      fetchCertificate();
    }
  }, [certId, fetchCertificate]);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const isExpired = certificate?.expires_at
    ? new Date(certificate.expires_at) < new Date()
    : false;

  const handleCopyCode = async () => {
    if (!certificate?.certificate_code) return;
    try {
      await navigator.clipboard.writeText(certificate.certificate_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // fallback
    }
  };

  const handleCopyVerifyLink = async () => {
    if (!certificate?.certificate_code) return;
    const verifyUrl = `${window.location.origin}/verifikasi-sertifikat?code=${certificate.certificate_code}`;
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // fallback
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="w-full h-32 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full h-64 bg-neutral5 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error || !certificate) {
    return (
      <div className="p-6 border rounded-[8px] flex flex-col items-center justify-center text-center gap-3 min-h-[400px]">
        <svg
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#D1D5DB"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <p className="text-sm text-neutral2">{error || "Sertifikat tidak ditemukan"}</p>
        <Link
          href="/dashboard/student/sertifikat"
          className="text-sm text-blue-600 underline hover:text-blue-700"
        >
          ← Kembali ke daftar sertifikat
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mt-2 p-4 lg:p-6 border rounded-[8px] flex flex-col gap-4">
        {/* Header with background image */}
        <div
          className="relative h-32 rounded-lg overflow-hidden bg-cover bg-center"
          style={{
            backgroundImage: certificate.path?.background_image
              ? `url(${certificate.path.background_image})`
              : "linear-gradient(110deg, #1B2F6E 0%, #2A4FC0 60%, #3B63E0 100%)",
          }}
        >
          <div className="absolute inset-0 bg-black/30 flex items-end p-4">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/80 font-semibold">
                Certificate Path
              </p>
              <h1 className="text-xl font-bold text-white truncate">
                {certificate.path?.name}
              </h1>
            </div>
          </div>
        </div>

        {/* Certificate Code */}
        <div className="border border-neutral4 rounded-lg p-4 flex items-center justify-between gap-3 bg-neutral5">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-wider text-neutral3 font-semibold mb-1">
              Kode Sertifikat
            </p>
            <p className="text-base font-mono font-semibold text-neutral1 truncate">
              {certificate.certificate_code}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="flex-shrink-0 px-3 py-2 rounded-lg border border-neutral4 text-sm text-neutral1 hover:bg-white transition-colors"
          >
            {copied ? "Tersalin!" : "Salin Kode"}
          </button>
        </div>

        {/* Info Section */}
        <div className="border border-neutral4 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-neutral4 bg-neutral5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-neutral2">
              Informasi Sertifikat
            </h3>
          </div>
          <div className="divide-y divide-neutral4">
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-neutral2">Tanggal Terbit</span>
              <span className="text-sm font-medium text-neutral1">
                {formatDate(certificate.created_at)}
              </span>
            </div>
            {certificate.expires_at && (
              <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-sm text-neutral2">Berlaku Hingga</span>
                <span className="text-sm font-medium text-neutral1">
                  {formatDate(certificate.expires_at)}
                </span>
              </div>
            )}
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-neutral2">Status</span>
              <span
                className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${
                  isExpired
                    ? "bg-red-100 text-red-700"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {isExpired ? "Kedaluwarsa" : "Aktif"}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2">
          {certificate.certificate_url ? (
            <Link
              href={certificate.certificate_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-[#1E3A8A] text-white px-4 py-2.5 rounded-lg hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              Download PDF
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="flex-1 bg-gray-300 text-gray-500 px-4 py-2.5 rounded-lg cursor-not-allowed flex items-center justify-center gap-2 text-sm font-medium"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              Download PDF (tidak tersedia)
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyVerifyLink}
            className="flex-1 px-4 py-2.5 rounded-lg border border-[#1E3A8A] text-[#1E3A8A] hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            Salin Link Verifikasi
          </button>
        </div>
      </div>
    </>
  );
};

export default CertificateDetailPage;