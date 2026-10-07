"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NotificationPopup = () => {
  const [show, setShow] = useState(false);

  const pathname = usePathname();

  // Ambil role dari URL
  // Contoh:
  const userRole = pathname.split("/")[2];

  // Dummy jumlah notifikasi yang belum dibaca
  const unreadCount: number = 5;

  // Popup muncul setelah 10 detik
  useEffect(() => {
    const showTimer = setTimeout(() => {
      setShow(true);
    }, 10000);

    return () => {
      clearTimeout(showTimer);
    };
  }, []);

  // Popup otomatis tertutup 10 detik setelah muncul
  useEffect(() => {
    if (!show) return;

    const hideTimer = setTimeout(() => {
      setShow(false);
    }, 10000);

    return () => {
      clearTimeout(hideTimer);
    };
  }, [show]);

  // Jangan tampilkan popup kalau tidak ada notifikasi
  if (!show || unreadCount === 0) {
    return null;
  }

  return (
    <div className="fixed top-5 right-5 z-[100] w-[340px] max-w-[calc(100vw-32px)]">
      <div className="bg-white border border-neutral4/70 rounded-xl shadow-xl shadow-neutral1/10 p-4">
        <div className="flex gap-3">

          {/* Icon Notifikasi */}
          <div className="shrink-0 w-9 h-9 rounded-lg bg-primary5 text-primary2 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </div>

          {/* Isi Popup */}
          <div className="min-w-0 flex-1">

            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-neutral1">
                Notifikasi
              </p>

              <button
                type="button"
                onClick={() => setShow(false)}
                className="text-neutral3 hover:text-neutral1 transition-colors"
                aria-label="Tutup notifikasi"
              >
                ✕
              </button>
            </div>

            {/* Pesan */}
            <p className="text-xs text-neutral3 leading-relaxed mt-1">
              Terdapat {unreadCount} notifikasi yang belum dibaca.
            </p>

            {/* Link ke halaman notifikasi sesuai role */}
            <Link
              href={`/dashboard/${userRole}/notification`}
              onClick={() => setShow(false)}
              className="inline-block mt-3 text-xs font-medium text-primary2 hover:text-primary1 transition-colors"
            >
              Lihat notifikasi
            </Link>

          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPopup;