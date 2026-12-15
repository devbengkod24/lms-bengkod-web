"use client";

import Link from "next/link";
import type { PertemuanSectionProps } from "./PertemuanSection";

type Props = Pick<PertemuanSectionProps,
  "kelasItem" | "presences" | "isMobile" | "role_user" | "onOpenModal" | "onOpenDeleteModal" | "onDeletePresence"
>;

export function MeetingList({
  kelasItem, presences, isMobile, role_user, onOpenModal, onOpenDeleteModal, onDeletePresence,
}: Props) {
  return (
    <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800">
          Daftar Pertemuan
        </h3>
      </div>

      {isMobile ? (
        <div className="p-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {presences.map((presence, index) => (
            <div
              key={presence.id}
              className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-300 hover:border-[#1E3A8A]/30 transform hover:-translate-y-1"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="bg-[#1E3A8A]/10 p-2 rounded-lg">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        stroke="#1E3A8A"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-[#1E3A8A] text-sm">
                      Pertemuan {presence.week}
                    </p>
                    <p className="text-xs text-gray-500">
                      {presence.presence_date_formatted}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full ${
                    presence.attendance_count > 0
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                    }`}
                >
                  {presence.attendance_count} hadir
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`${kelasItem.classroom.id}/${presence.id}`}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#1E3A8A] text-white py-2 rounded-lg text-xs font-medium"
                >
                  Masuk
                </Link>
                <button
                  onClick={() => onOpenModal("edit", presence)}
                  className="p-2 bg-[#FFC150]/20 rounded-lg text-[#B8860B] hover:bg-[#FFC150]/30"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor">
                    <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                  </svg>
                </button>
                {role_user !== "assistant" && role_user !== "student" && (
                  <button
                    onClick={() =>
                      onOpenDeleteModal(() =>
                        onDeletePresence(String(presence.id)),
                      )
                    }
                    className="p-2 bg-red-100 rounded-lg text-red-600 hover:bg-red-200"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor">
                      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr>
                <th className="px-6 py-4 text-left font-medium">No</th>
                <th className="px-6 py-4 text-left font-medium">Pertemuan</th>
                <th className="px-6 py-4 text-left font-medium">Tanggal</th>
                <th className="px-6 py-4 text-center font-medium">Kehadiran</th>
                <th className="px-6 py-4 text-center font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {presences.map((presence, index) => (
                <tr key={presence.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4 text-[#888888]">{index + 1}</td>
                  <td className="px-6 py-4 font-semibold text-[#1E3A8A]">
                    Pertemuan {presence.week}
                  </td>
                  <td className="px-6 py-4 text-[#888888]">
                    {presence.presence_date_formatted}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      presence.attendance_count > 0
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                      }`}>
                      {presence.attendance_count}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`${kelasItem.classroom.id}/${presence.id}`}
                        className="flex items-center gap-1.5 bg-[#1E3A8A] text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#152A66] transition-colors"
                      >
                        Masuk
                      </Link>
                      <button
                        onClick={() => onOpenModal("edit", presence)}
                        className="p-2 bg-[#FFC150]/20 rounded-lg text-[#B8860B] hover:bg-[#FFC150]/30 transition-all"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor">
                          <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                        </svg>
                      </button>
                      {role_user !== "assistant" && role_user !== "student" && (
                        <button
                          onClick={() =>
                            onOpenDeleteModal(() =>
                              onDeletePresence(String(presence.id)),
                            )
                          }
                          className="p-2 bg-red-100 rounded-lg text-red-600 hover:bg-red-200 transition-all"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
