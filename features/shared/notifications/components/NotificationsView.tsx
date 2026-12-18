"use client";

import {
  RiAwardLine,
  RiCalendarEventLine,
  RiFileTextLine,
  RiNotification3Line,
} from "@remixicon/react";
import { useNotifications } from "../hooks/useNotifications";
import type { NotificationCategory } from "../types";

function CategoryIcon({ category }: { category: NotificationCategory }) {
  if (category === "absence") return <RiFileTextLine size={18} aria-hidden />;
  if (category === "feedback" || category === "token") {
    return <RiAwardLine size={18} aria-hidden />;
  }
  if (category === "schedule") return <RiCalendarEventLine size={18} aria-hidden />;
  return <RiNotification3Line size={18} aria-hidden />;
}

export function NotificationsView() {
  const {
    items,
    totalItems,
    unreadCount,
    currentPage,
    totalPages,
    setCurrentPage,
    markAllAsRead,
    handleOpenNotification,
  } = useNotifications();

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="!text-xl !font-semibold !leading-7 text-ink">Notifikasi</h1>
          <p className="mt-1 !text-[13px] leading-5 text-muted-foreground">
            {unreadCount > 0
              ? `${unreadCount} notifikasi belum dibaca`
              : "Semua notifikasi sudah dibaca"}
          </p>
        </div>

        <button
          type="button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
          className="text-[13px] font-medium text-navy800 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
        >
          Tandai semua
        </button>
      </header>

      <div className="overflow-hidden rounded-xl border border-line bg-white divide-y divide-line">
        {totalItems === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-5 py-16 text-center text-muted-foreground">
            <RiNotification3Line size={28} aria-hidden />
            <p className="!text-sm">Belum ada notifikasi.</p>
          </div>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleOpenNotification(item)}
              className={`flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors ${
                item.read ? "bg-white hover:bg-slate-50/70" : "bg-navy50/60 hover:bg-navy50"
              }`}
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <span
                  className={`inline-grid size-10 shrink-0 place-items-center rounded-lg ${
                    item.read
                      ? "bg-slate-100 text-muted-foreground"
                      : "bg-navy100/80 text-navy800"
                  }`}
                >
                  <CategoryIcon category={item.category} />
                </span>
                <div className="min-w-0">
                  <p
                    className={`!text-[13.5px] !leading-5 text-ink ${
                      item.read ? "!font-normal" : "!font-semibold"
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="mt-0.5 !text-[12.5px] !font-normal !leading-5 text-muted-foreground">
                    {item.body}
                  </p>
                  <p className="mt-1.5 !text-[11px] !font-normal text-muted-foreground">
                    {item.time}
                  </p>
                </div>
              </div>

              {!item.read && (
                <span
                  aria-label="Belum dibaca"
                  className="mt-2 size-2 shrink-0 rounded-full bg-navy800"
                />
              )}
            </button>
          ))
        )}
      </div>

      {totalPages > 0 && (
        <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted-foreground">
          <span>
            Halaman {currentPage} dari {totalPages}
          </span>
          <nav aria-label="Halaman notifikasi" className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="h-8 rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink hover:bg-navy50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                aria-current={page === currentPage ? "page" : undefined}
                onClick={() => setCurrentPage(page)}
                className="inline-grid size-8 place-items-center rounded-lg border border-line bg-white text-xs text-ink hover:bg-navy50 aria-[current=page]:border-navy800 aria-[current=page]:bg-navy800 aria-[current=page]:font-semibold aria-[current=page]:text-white"
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="h-8 rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink hover:bg-navy50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>
          </nav>
        </footer>
      )}
    </section>
  );
}
