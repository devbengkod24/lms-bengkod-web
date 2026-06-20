"use client";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import React, { useEffect, useState } from "react";
import { timeNow } from "@/app/lib/timeNow";
import { getAllCertificateV3 } from "@/app/api/student/course";
import Link from "next/link";

const StudentSertifikatPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchCertificate, setSearchCertificate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [allCertificate, setAllCertificate] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });
  const [copiedId, setCopiedId] = useState(null);

  const fetchData = async (page = 1, search = "") => {
    setIsLoading(true);
    try {
      const response = await getAllCertificateV3(search, page, 10);
      const res = response as any;
      setAllCertificate(res.data ?? []);
      setPagination(
        res.meta?.pagination ?? {
          page,
          per_page: 10,
          total: 0,
          last_page: 1,
        }
      );
      setError(null);
    } catch (err) {
      setError("Gagal memuat data sertifikat");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(currentPage, searchCertificate);
    }, 300);
    return () => clearTimeout(timer);
  }, [currentPage, searchCertificate]);

  const handleSearchChange = (value) => {
    setSearchCertificate(value);
    setCurrentPage(1);
  };

  const handleCopyCode = async (certId, code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(certId);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // fallback: do nothing
    }
  };

  const today = timeNow();
  const dataBreadcrumb = [{ text: "Sertifikat" }];

  if (isLoading && allCertificate.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg md:col-span-2" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 flex flex-col gap-2">
        <div className="flex flex-col gap-2">
          <h1 className="text-lg font-semibold">Sertifikat</h1>
          <p className="text-md text-neutral3">
            Dapatkan sertifikat setelah menyelesaikan semua kursus dan quiz pada
            pembelajaran.
          </p>
        </div>

        <div className="flex justify-between items-center mb-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Cari sertifikat..."
              className="border rounded-lg p-2 pr-10 w-full"
              onChange={(e) => handleSearchChange(e.target.value)}
              value={searchCertificate}
            />
            <button className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 lg:gap-y-6">
          {allCertificate.map((certificate) => (
            <Link
              href={`/dashboard/student/sertifikat/${certificate.id}`}
              key={certificate.id}
              className="w-full bg-white rounded-lg border p-4 flex flex-col gap-3 hover:shadow-md transition-all duration-300 cursor-pointer"
            >
              <div className="flex gap-3">
                {certificate.path?.image && (
                  <img
                    src={certificate.path.image}
                    alt={certificate.path?.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-medium text-neutral1 truncate">
                    {certificate.path?.name}
                  </h2>
                  <p className="text-[11px] text-neutral3 mt-1 font-mono truncate">
                    {certificate.certificate_code}
                  </p>
                  <p className="text-xs text-neutral3 mt-1">
                    Diterbitkan:{" "}
                    {new Date(certificate.created_at).toLocaleDateString(
                      "id-ID",
                      {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </p>
                  {certificate.expires_at && (
                    <p className="text-[11px] text-neutral3 mt-0.5">
                      Berlaku hingga:{" "}
                      {new Date(certificate.expires_at).toLocaleDateString(
                        "id-ID",
                        {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (certificate.certificate_url) {
                      window.open(
                        certificate.certificate_url,
                        "_blank",
                        "noopener,noreferrer"
                      );
                    }
                  }}
                  disabled={!certificate.certificate_url}
                  className="flex-1 bg-[#1E3A8A] text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors duration-300 flex items-center justify-center gap-1.5 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyCode(certificate.id, certificate.certificate_code)
                  }
                  className="px-3 py-2 rounded-lg border border-[#1E3A8A] text-[#1E3A8A] hover:bg-blue-50 transition-colors text-sm font-medium whitespace-nowrap"
                >
                  {copiedId === certificate.id ? "Tersalin!" : "Salin Kode"}
                </button>
              </div>
            </Link>
          ))}
        </div>

        {allCertificate.length === 0 && !isLoading && (
          <div className="col-span-1 lg:col-span-2 text-center py-12">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#D1D5DB"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mx-auto"
            >
              <circle cx="12" cy="8" r="6" />
              <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
            </svg>
            <p className="text-sm text-neutral3 mt-3">
              {searchCertificate
                ? "Tidak ada sertifikat yang cocok dengan pencarian"
                : "Belum ada sertifikat. Selesaikan learning path untuk mendapat sertifikat."}
            </p>
          </div>
        )}

        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t">
            <p className="text-sm text-neutral3">
              Menampilkan {allCertificate.length} dari {pagination.total} sertifikat
            </p>
            <div className="flex gap-2 items-center">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded border border-neutral4 text-sm disabled:opacity-50 hover:bg-neutral5 transition-colors"
              >
                ← Sebelumnya
              </button>
              <span className="px-3 py-1.5 text-sm text-neutral2">
                Halaman {currentPage} / {pagination.last_page}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) =>
                    Math.min(pagination.last_page, p + 1)
                  )
                }
                disabled={currentPage === pagination.last_page}
                className="px-3 py-1.5 rounded border border-neutral4 text-sm disabled:opacity-50 hover:bg-neutral5 transition-colors"
              >
                Selanjutnya →
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default StudentSertifikatPage;