"use client";

import Link from "next/link";
import type { Classroom, ClassroomActions } from "../types";

export function ClassroomActionsCell({ classroom, canManage, canDelete, onDelete }: ClassroomActions & { classroom: Classroom }) {
  return (
    <td className="px-6 py-4 min-w-[120px]">
      <div className="flex gap-1.5 justify-center items-center whitespace-nowrap">
        <Link
          href={`kelas/${classroom.id}`}
          className="bg-[#1E3A8A] hover:bg-[#152A66] p-1.5 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="16px"
            viewBox="0 0 24 24"
            width="16px"
            className="fill-white"
          >
            <path d="M0 0h24v24H0V0z" fill="none" />
            <path d="M12 4C7 4 2.73 7.11 1 11.5 2.73 15.89 7 19 12 19s9.27-3.11 11-7.5C21.27 7.11 17 4 12 4zm0 12.5c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
          </svg>
        </Link>

        {canManage && (
          <Link
            href={{
              pathname: classroom.is_free
                ? `kelas/${classroom.id}/edit/free`
                : `kelas/${classroom.id}/edit/premium`,
            }}
            className="bg-yellow-500 hover:bg-yellow-600 p-1.5 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16px"
              viewBox="0 0 24 24"
              width="16px"
              className="fill-white"
            >
              <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
            </svg>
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
            className={`p-1.5 rounded-[6px] transition-all duration-300 focus:outline-none ${
              classroom.student_count > 0
                ? "bg-gray-200 cursor-not-allowed"
                : "bg-red-500 hover:bg-red-600 hover:scale-105 focus:ring-2 focus:ring-red-500/50"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16px"
              viewBox="0 0 24 24"
              width="16px"
              className={classroom.student_count > 0 ? "fill-gray-400" : "fill-white"}
            >
              <path d="M0 0h24v24H0z" fill="none" />
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
            </svg>
          </button>
        )}
      </div>
    </td>
  );
}
