"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createRequestNoAuth } from "@/app/api/request";
import {
  MAINTENANCE_PENDING_SUBMIT_KEY,
  MAINTENANCE_RETURN_KEY,
} from "@/app/lib/maintenance";

const TEETH = [0, 45, 90, 135, 180, 225, 270, 315];

function GearMotif({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g className="bk-gear">
        <circle
          cx="100"
          cy="100"
          r="58"
          stroke="currentColor"
          strokeWidth="7"
        />
        <circle
          cx="100"
          cy="100"
          r="22"
          stroke="currentColor"
          strokeWidth="7"
        />
        {TEETH.map((deg) => (
          <rect
            key={deg}
            x="92"
            y="14"
            width="16"
            height="28"
            rx="4"
            stroke="currentColor"
            strokeWidth="7"
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
      </g>
    </svg>
  );
}

export default function MaintenanceScreen() {
  const [checking, setChecking] = useState(false);
  const [retryMessage, setRetryMessage] = useState<string | null>(null);
  const [hasPendingSubmit, setHasPendingSubmit] = useState(false);

  useEffect(() => {
    try {
      setHasPendingSubmit(
        sessionStorage.getItem(MAINTENANCE_PENDING_SUBMIT_KEY) === "1"
      );
    } catch {}
  }, []);

  const handleRetry = async () => {
    if (checking) return;
    setChecking(true);
    setRetryMessage(null);

    try {
      await createRequestNoAuth("/api/v1/public/homepage/dashboard");

      try {
        sessionStorage.removeItem(MAINTENANCE_PENDING_SUBMIT_KEY);
        const back = sessionStorage.getItem(MAINTENANCE_RETURN_KEY);
        sessionStorage.removeItem(MAINTENANCE_RETURN_KEY);
        window.location.href =
          back && back !== "/maintenance" ? back : "/";
      } catch {
        window.location.href = "/";
      }
    } catch (error: any) {
      if (error?.status === 503) {
        setRetryMessage("Layanan masih dalam pemeliharaan. Silakan coba lagi beberapa saat lagi.");
      } else {
        setRetryMessage("Belum dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F5F7FA] text-neutral1 selection:bg-primary5 selection:text-primary1">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-[12%] top-1/2 hidden -translate-y-1/2 text-primary1/[0.07] sm:block">
          <GearMotif className="h-[min(78vh,680px)] w-[min(78vh,680px)]" />
        </div>
        <div className="absolute -right-24 -top-24 text-primary1/[0.06] sm:hidden">
          <GearMotif className="h-64 w-64" />
        </div>
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-8 sm:px-10 sm:py-10">
        <header>
          <Image
            src="/logo/bengkelkoding-text.png"
            alt="Bengkel Koding"
            width={168}
            height={62}
            priority
            className="h-auto w-[136px] sm:w-[168px]"
          />
        </header>

        <main className="flex flex-1 items-center">
          <div className="w-full max-w-xl">
            <h1 className="text-balance text-[2.6rem] font-bold leading-[1.05] tracking-[-0.03em] text-primary1 sm:text-[3.4rem]">
              Sedang Dalam Pemeliharaan
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-neutral2 sm:text-lg">
              Kami sedang meningkatkan layanan untuk membuat pengalaman
              belajarmu lebih baik. Silakan coba lagi beberapa saat lagi.
            </p>

            <div className="mt-7 flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="bk-dot absolute inline-flex h-full w-full rounded-full bg-secondary1" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-secondary1" />
              </span>
              <span className="text-sm font-medium text-neutral2">
                Pemeliharaan sedang berlangsung
              </span>
            </div>

            {hasPendingSubmit && (
              <div className="mt-6 flex max-w-md items-start gap-3 rounded-xl bg-secondary3/50 px-4 py-3 text-sm leading-relaxed text-yellow1">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                  <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                </svg>
                <span>
                  Data yang sedang dikirim{" "}
                  <strong className="font-semibold">belum terkirim</strong>.
                  Silakan kirim ulang setelah layanan pulih.
                </span>
              </div>
            )}

            <button
              onClick={handleRetry}
              disabled={checking}
              className={`group mt-8 inline-flex items-center gap-2.5 rounded-xl px-7 py-3.5 text-[15px] font-semibold text-white transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary3 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F7FA] ${
                checking
                  ? "cursor-not-allowed bg-neutral4 text-neutral2 shadow-none"
                  : "bg-primary2 shadow-[0_4px_16px_rgba(29,78,216,0.28)] hover:-translate-y-0.5 hover:bg-primary1 hover:shadow-[0_8px_22px_rgba(29,78,216,0.34)] active:translate-y-0"
              }`}
            >
              {checking ? (
                <svg
                  className="bk-spin h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="opacity-25"
                  />
                  <path
                    d="M12 2a10 10 0 0 1 10 10"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg
                  className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              )}
              {checking ? "Mengecek..." : "Coba Lagi"}
            </button>

            {retryMessage && (
              <p
                className="mt-4 max-w-md text-sm leading-relaxed text-neutral3"
                role="status"
                aria-live="polite"
              >
                {retryMessage}
              </p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
