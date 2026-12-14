"use client";

import Link from "next/link";
import type { Classroom, ClassroomActions } from "../types";

export function ClassroomCards({ kelas, canManage, canDelete, onDelete }: ClassroomActions & { kelas: Classroom[] }) {
  return (
    <div className="mx-auto mt-4 w-full">
      <section className="flex flex-col gap-4">
        {kelas.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-[#888888]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="48"
              width="48"
              viewBox="0 -960 960 960"
              className="opacity-30 fill-current"
            >
              <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
            </svg>
            <p>Tidak ada kelas tersedia</p>
          </div>
        ) : (
          kelas.map((classroom, index) => (
            <div
              key={classroom.id}
              className="w-full flex flex-col gap-3 border border-slate-200 p-4 rounded-2xl bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Header: icon + nama + dosen + badge kategori */}
              <div className="flex items-start gap-3">
                <div className="bg-[#F0F5FE] w-12 h-12 flex-shrink-0 flex justify-center items-center rounded-xl">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="20"
                    width="20"
                    viewBox="0 -960 960 960"
                    className="fill-[#1E3A8A]"
                  >
                    <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
                  </svg>
                </div>

                <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                  <p className="font-medium text-[#1E3A8A] text-sm leading-snug">
                    {classroom.name}
                  </p>
                  <p className="text-xs text-[#888888] truncate">
                    {classroom.lecture_name || classroom.lecture?.name}
                  </p>
                </div>

                {classroom.is_free ? (
                  <span className="flex-shrink-0 bg-green-100 text-green-700 px-2 py-1 rounded-md text-[10px] font-semibold">
                    Free
                  </span>
                ) : (
                  <span className="flex-shrink-0 bg-purple-100 text-purple-700 px-2 py-1 rounded-md text-[10px] font-semibold">
                    Premium
                  </span>
                )}
              </div>

              {/* Badges: hari, jam, ruang */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {classroom.day_label ? (
                  <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md text-[11px] font-medium">
                    {classroom.day_label}
                  </span>
                ) : null}
                {classroom.time_start && classroom.time_end ? (
                  <span className="bg-green-50 text-green-700 px-2.5 py-1 rounded-md text-[11px] font-medium">
                    {classroom.time_start}–{classroom.time_end}
                  </span>
                ) : null}
                {classroom.room ? (
                  <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md text-[11px] font-medium">
                    Ruang {classroom.room}
                  </span>
                ) : null}
              </div>

              {/* Footer: kuota mahasiswa */}
              <div className="flex items-center gap-1.5 text-xs pt-3 border-t border-slate-100">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="14px"
                  viewBox="0 0 24 24"
                  width="14px"
                  className="fill-blue-600"
                >
                  <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V18c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05.02.01.03.03.04.04 1.14.83 1.93 1.94 1.93 3.41V18c0 .35-.07.69-.18 1H22c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5z" />
                </svg>
                <span className="font-semibold text-blue-700">
                  {classroom.student_count} / {classroom.quota}
                </span>
                <span className="text-[#888888]">Mahasiswa</span>
              </div>

              {/* Action buttons */}
              <div className={`grid gap-2 ${canManage ? "grid-cols-2" : "grid-cols-1"}`}>
                <Link
                  href={`kelas/${classroom.id}`}
                  className="bg-[#1E3A8A] hover:bg-[#152A66] text-white py-2.5 px-3 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-[1.02] focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none text-center"
                >
                  Lihat Detail
                </Link>
                {canManage && (
                  <Link
                    href={{
                      pathname: classroom.is_free
                        ? `kelas/${classroom.id}/edit/free`
                        : `kelas/${classroom.id}/edit/premium`,
                    }}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white py-2.5 px-3 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-[1.02] focus:ring-2 focus:ring-yellow-500/50 focus:outline-none text-center"
                  >
                    Edit
                  </Link>
                )}
                {canDelete && (
                  <button
                    disabled={classroom.student_count > 0}
                    onClick={() => onDelete(classroom)}
                    title={
                      classroom.student_count > 0
                        ? `Tidak bisa dihapus — masih ada ${classroom.student_count} mahasiswa`
                        : "Hapus Kelas"
                    }
                    className={`col-span-2 py-2.5 px-3 rounded-lg text-xs font-medium transition-all duration-300 text-center ${
                      classroom.student_count > 0
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-red-500 hover:bg-red-600 text-white hover:scale-[1.02] focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                    }`}
                  >
                    Hapus Kelas
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
