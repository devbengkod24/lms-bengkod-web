"use client";

import Link from "next/link";
import type { Classroom } from "../types";

export function ClassroomActionsCell({ classroom }: { classroom: Classroom }) {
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
      </div>
    </td>
  );
}
