"use client";

import { useMemo, useState } from "react";

interface NotificationItem {
  id: number;
  title: string;
  body: string;
  time: string;
  read: boolean;
  href: string;
}

const notificationData: NotificationItem[] = [
  {
    id: 1,
    title: "Tugas baru dibuka",
    body: "Tugas 3 Linked List telah dibuka untuk dikerjakan.",
    time: "5 menit yang lalu",
    read: false,
    href: "/dashboard/student/kelas/1",
  },
  {
    id: 2,
    title: "Deadline tugas besok",
    body: "Tugas Algoritma & Struktur Data akan berakhir besok.",
    time: "1 jam yang lalu",
    read: false,
    href: "/dashboard/student/kelas/2",
  },
  {
    id: 3,
    title: "Pengumpulan berhasil",
    body: "Tugas Pemrograman Web berhasil dikumpulkan.",
    time: "Kemarin",
    read: true,
    href: "/dashboard/student/kelas/3",
  },
  {
    id: 4,
    title: "Nilai tugas diperbarui",
    body: "Nilai tugas Anda telah diperbarui oleh dosen.",
    time: "Kemarin",
    read: true,
    href: "/dashboard/student/kelas/4",
  },
  {
    id: 5,
    title: "Materi baru tersedia",
    body: "Materi baru telah ditambahkan ke kelas Anda.",
    time: "2 hari yang lalu",
    read: false,
    href: "/dashboard/student/kelas/5",
  },
  {
    id: 6,
    title: "Quiz baru tersedia",
    body: "Quiz baru dapat dikerjakan mulai hari ini.",
    time: "2 hari yang lalu",
    read: true,
    href: "/dashboard/student/kelas/6",
  },
  {
    id: 7,
    title: "Kelas dimulai",
    body: "Kelas Anda telah dimulai.",
    time: "3 hari yang lalu",
    read: true,
    href: "/dashboard/student/kelas/7",
  },
  {
    id: 8,
    title: "Tugas berhasil dikumpulkan",
    body: "Pengumpulan tugas Anda berhasil.",
    time: "3 hari yang lalu",
    read: true,
    href: "/dashboard/student/kelas/8",
  },
  {
    id: 9,
    title: "Pengumuman kelas",
    body: "Terdapat pengumuman baru dari dosen.",
    time: "4 hari yang lalu",
    read: true,
    href: "/dashboard/student/kelas/9",
  },
  {
    id: 10,
    title: "Jadwal kelas diperbarui",
    body: "Jadwal kelas Anda telah diperbarui.",
    time: "5 hari yang lalu",
    read: true,
    href: "/dashboard/student/kelas/10",
  },
  {
    id: 11,
    title: "Materi tambahan tersedia",
    body: "Materi tambahan telah tersedia.",
    time: "6 hari yang lalu",
    read: true,
    href: "/dashboard/student/kelas/11",
  },
];

export default function NotificationPage() {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(notificationData);

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const totalPages = Math.ceil(
    notifications.length / itemsPerPage
  );

  const currentNotifications = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;

    return notifications.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [notifications, currentPage]);

  const handleNotificationClick = (id: number) => {
    const notification = notifications.find(
      (item) => item.id === id
    );

    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              read: true,
            }
          : item
      )
    );

    if (notification?.href) {
      window.location.href = notification.href;
    }
  };

  const handleDelete = (id: number) => {
    setNotifications((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        read: true,
      }))
    );
  };

  return (
    <div className="p-4 md:p-6">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-neutral1">
            Notifikasi
          </h1>

          <p className="text-sm text-neutral3 mt-1">
            {unreadCount > 0
              ? `${unreadCount} notifikasi belum dibaca`
              : "Semua notifikasi sudah dibaca"}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            className="text-sm font-medium text-primary2 hover:text-primary1"
          >
            Tandai semua
          </button>
        )}
      </div>

      {/* NOTIFICATION LIST */}
      <div className="bg-white border border-neutral4/70 rounded-xl overflow-hidden">

        {currentNotifications.length === 0 ? (
          <div className="px-5 py-16 text-center">

            <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-neutral5 flex items-center justify-center text-neutral3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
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

            <p className="text-sm font-medium text-neutral2">
              Tidak ada notifikasi
            </p>

            <p className="text-xs text-neutral3 mt-1">
              Notifikasi baru akan muncul di sini.
            </p>
          </div>
        ) : (
          currentNotifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() =>
                handleNotificationClick(notification.id)
              }
              className={`group flex gap-4 px-5 py-4 border-b border-neutral4/50 cursor-pointer transition-colors hover:bg-primary5/40 ${
                !notification.read
                  ? "bg-blue-50/60"
                  : "bg-white"
              }`}
            >

              {/* ICON */}
              <div
                className={`mt-0.5 shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                  !notification.read
                    ? "bg-primary5 text-primary2"
                    : "bg-neutral5 text-neutral3"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3v18" />
                  <path d="M5 8h14" />
                  <path d="M5 16h14" />
                </svg>
              </div>

              {/* CONTENT */}
              <div className="min-w-0 flex-1">

                <div className="flex items-start gap-2">
                  <p
                    className={`text-sm ${
                      !notification.read
                        ? "font-semibold text-neutral1"
                        : "font-medium text-neutral2"
                    }`}
                  >
                    {notification.title}
                  </p>

                  {/* UNREAD DOT */}
                  {!notification.read && (
                    <span className="mt-1.5 shrink-0 w-2 h-2 rounded-full bg-primary2" />
                  )}
                </div>

                <p className="text-xs text-neutral3 leading-relaxed mt-1">
                  {notification.body}
                </p>

                <p className="text-[11px] text-neutral3 mt-2">
                  {notification.time}
                </p>
              </div>

              {/* DELETE */}
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleDelete(notification.id);
                }}
                className="self-start shrink-0 opacity-0 group-hover:opacity-100 text-neutral3 hover:text-red1 transition-opacity p-1.5 rounded hover:bg-red3/40"
                aria-label="Hapus notifikasi"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v5M14 11v5" />
                </svg>
              </button>

            </div>
          ))
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">

          <p className="text-xs text-neutral3">
            Halaman {currentPage} dari {totalPages}
          </p>

          <div className="flex items-center gap-1">

            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((prev) => prev - 1)
              }
              className="px-3 py-1.5 text-xs border border-neutral4 rounded-lg disabled:opacity-40 hover:bg-neutral5"
            >
              Sebelumnya
            </button>

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            ).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 text-xs rounded-lg ${
                  currentPage === page
                    ? "bg-primary2 text-white"
                    : "border border-neutral4 hover:bg-neutral5"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => prev + 1)
              }
              className="px-3 py-1.5 text-xs border border-neutral4 rounded-lg disabled:opacity-40 hover:bg-neutral5"
            >
              Berikutnya
            </button>

          </div>
        </div>
      )}

    </div>
  );
}