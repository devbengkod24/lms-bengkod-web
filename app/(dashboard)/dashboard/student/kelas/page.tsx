"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getStudentClassroomsHistoryV3 } from "@/app/api/student/course";

type ClassroomItem = {
  id: number;
  name: string;
  is_free?: boolean;
};

const StudentRiwayatKelasPage = () => {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [historyList, setHistoryList] = useState<ClassroomItem[]>([]);
  const [hasFetched, setHasFetched] = useState(false);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await getStudentClassroomsHistoryV3();
        const res = response as any;
        const list: ClassroomItem[] = Array.isArray(res?.data) ? res.data : [];
        setHistoryList(list);
        setError(null);
        setHasFetched(true);
      } catch (err: any) {
        setError("Gagal memuat data riwayat kelas");
      }
      setIsLoading(false);
    };
    fetchData();
  }, []);

  if (isLoading && !hasFetched) {
    return (
      <div className="px-4 lg:px-6 gap-x-4 gap-y-6 flex flex-col gap-2">
        <div className="h-6 w-48 bg-neutral5 animate-pulse rounded" />
        <div className="h-4 w-[28rem] bg-neutral5 animate-pulse rounded" />
      </div>
    );
  }

  return (
    <div className="px-4 lg:px-6 gap-x-4 gap-y-6 flex flex-col gap-2">
      <div className="flex flex-col gap-2">
        <h1 className="text-lg font-semibold">Riwayat Kelas</h1>
        <p className="text-md text-neutral3">
          Daftar kelas yang sudah tidak aktif. Konten dapat dibaca dalam mode
          hanya-baca.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-red2">{error}</p>
      ) : historyList.length === 0 ? (
        <p className="text-sm text-neutral3">Belum ada kelas yang masuk riwayat.</p>
      ) : (
        <ul className="space-y-2 font-medium max-w-2xl">
          <li>
            <button
              type="button"
              className="flex items-center w-full p-2 text-primary1 fill-primary1 rounded-lg hover:bg-primary5 transition-all ease-in-out duration-200"
              aria-controls="dropdown-riwayat-kelas"
              data-collapse-toggle="dropdown-riwayat-kelas"
              onClick={() => setIsOpen(!isOpen)}
            >
              <svg
                width="18"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="shrink-0"
              >
                <path
                  d="M3 12a9 9 0 1 0 3-6.7L3 8"
                  stroke="#1E3A8A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M3 3v5h5"
                  stroke="#1E3A8A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 7v5l3 2"
                  stroke="#1E3A8A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="flex-1 ms-3 text-left whitespace-nowrap text-neutral1 text-sm">
                Riwayat Kelas ({historyList.length})
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="24px"
                viewBox="0 0 24 24"
                width="24px"
                className={`${isOpen ? "rotate-180" : ""}`}
              >
                <path d="M8.71 11.71l2.59 2.59c.39.39 1.02.39 1.41 0l2.59-2.59c.63-.63.18-1.71-.71-1.71H9.41c-.89 0-1.33 1.08-.7 1.71z" />
              </svg>
            </button>
            {isOpen && (
              <ul id="dropdown-riwayat-kelas" className="py-2 space-y-2">
                {historyList.map((cls) => {
                  const link = `/dashboard/student/classroom/${cls.id}`;
                  const isActive = link === pathname;
                  return (
                    <li key={cls.id}>
                      <Link
                        href={link}
                        className={`pl-10 text-neutral1 text-sm flex items-center p-2 rounded-lg transition-all ease-in-out duration-200 ${
                          isActive
                            ? "bg-primary1 text-white"
                            : "hover:bg-primary5"
                        }`}
                      >
                        <span className="truncate">{cls.name}</span>
                        {cls.is_free && (
                          <span
                            className={`ml-2 px-1.5 py-0.5 text-[9px] font-semibold rounded shrink-0 ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-green-50 text-green-700 border border-green-200"
                            }`}
                          >
                            Free
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        </ul>
      )}
    </div>
  );
};

export default StudentRiwayatKelasPage;