"use client";

import { useStudentNotifications } from "../hooks/useStudentNotifications";
import Link from "next/link";
import { useState } from "react";
import { RiArrowRightLine, RiNotification3Line } from "@remixicon/react";
import { StudentDataState, StudentPageHeader } from "@/features/student/dashboard-ui";
import { NotificationPagination } from "./NotificationPagination";

const PAGE_SIZE = 5;

export function StudentNotifications() {
  const { items, failed, setFailed, setAttempt } = useStudentNotifications();
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil((items?.length ?? 0) / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstItem = (currentPage - 1) * PAGE_SIZE;
  const visibleItems = items?.slice(firstItem, firstItem + PAGE_SIZE) ?? [];

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-surface p-5 sm:px-6">
        <StudentPageHeader title="Notifikasi" description="Lihat pengumuman kelas terbaru yang tersedia untuk akun Anda." />
      </section>
      {failed ? <StudentDataState state="error" message="Pengumuman gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
        setPage(1);
        setFailed(false);
        setAttempt((value) => value + 1);
      }} /> : !items ? <StudentDataState state="loading" message="Memuat pengumuman kelas…" />
        : items.length === 0 ? <StudentDataState state="empty" message="Belum ada pengumuman kelas." />
          : (<>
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
          </>)}
    </div>
  );
}
