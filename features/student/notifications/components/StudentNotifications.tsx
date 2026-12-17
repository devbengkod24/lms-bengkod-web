"use client";

import { useStudentNotifications } from "../hooks/useStudentNotifications";
import Link from "next/link";
import { useState } from "react";
import { RiArrowRightLine, RiNotification3Line } from "@remixicon/react";
import { StudentDataState, StudentPageHeader } from "@/features/student/dashboard-ui";
import { Button } from "@/features/shared/ui";
import { NotificationPagination } from "./NotificationPagination";
import { getNotificationPage } from "../utils/pagination";

export function StudentNotifications() {
  const { result, loading, retry } = useStudentNotifications();
  const [page, setPage] = useState(1);
  const { totalPages, currentPage, visibleItems } = getNotificationPage(result?.items ?? [], page);
  const failed = result?.status === "failed";
  const showLoading = !result || (failed && loading);

  function retryFromFirstPage() {
    setPage(1);
    retry();
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-surface p-5 sm:px-6">
        <StudentPageHeader title="Notifikasi" description="Lihat pengumuman kelas terbaru yang tersedia untuk akun Anda." />
      </section>
      {showLoading && <StudentDataState state="loading" message="Memuat pengumuman kelas…" />}
      {failed && !loading && (
        <StudentDataState state="error" message="Pengumuman gagal dimuat. Periksa koneksi dan coba lagi." retry={retryFromFirstPage} />
      )}
      {result?.status === "partial" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
          <p role="status" className="text-sm text-warning">
            {loading ? "Memuat ulang pengumuman…" : "Sebagian pengumuman gagal dimuat. Periksa koneksi dan coba lagi."}
          </p>
          <Button type="button" variant="secondary" onClick={retryFromFirstPage} disabled={loading}>Coba lagi</Button>
        </div>
      )}
      {result?.status === "complete" && result.items.length === 0 && (
        <StudentDataState state="empty" message="Belum ada pengumuman kelas." />
      )}
      {visibleItems.length > 0 && (
        <>
          <ul className="overflow-hidden rounded-xl border border-line bg-surface">
            {visibleItems.map((item) => (
              <li key={`${item.classroom_id}-${item.id}`} className="border-b border-line last:border-0">
                <Link href={`/dashboard/student/classroom/${item.classroom_id}?tab=pengumuman`} className="flex items-start gap-3 p-4 hover:bg-navy50 sm:px-6">
                  <RiNotification3Line aria-hidden="true" className="size-9 shrink-0 rounded-lg bg-navy50 p-2 text-navy800" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold text-ink">{item.title}</h2>
                    <p className="mt-1 break-words text-sm text-muted-foreground">{item.description}</p>
                    {item.created_at && <time className="mt-2 block text-xs text-muted-foreground" dateTime={item.created_at}>
                      {new Date(item.created_at).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                    </time>}
                  </div>
                  <RiArrowRightLine aria-hidden="true" className="size-4 shrink-0 text-navy800" />
                </Link>
              </li>
            ))}
          </ul>
          {totalPages > 1 && <NotificationPagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />}
        </>
      )}
    </div>
  );
}
