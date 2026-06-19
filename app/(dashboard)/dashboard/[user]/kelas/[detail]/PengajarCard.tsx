"use client";

import Image from "next/image";

interface PengajarCardProps {
  lecture?: { name: string; npp?: string; image?: string } | string;
  assistants: { id?: number | string; name: string; nim?: string; image?: string }[];
}

const TeacherItem = ({
  name,
  id,
  role,
  image,
  isLast,
}: {
  name: string;
  id: string;
  role: string;
  image?: string;
  isLast?: boolean;
}) => {
  return (
    <div
      className={`flex items-center gap-3 py-3 ${
        !isLast ? "border-b border-gray-100" : ""
      }`}
    >
      <div className="flex-shrink-0">
        <Image
          src={image || "/images/default-avatar.png"}
          alt={name}
          width={48}
          height={48}
          className="w-12 h-12 rounded-full object-cover border border-gray-200"
        />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {name}
        </p>

        {id && <p className="text-xs text-gray-400">{id}</p>}

        <p className="text-xs font-medium text-[#4A7CF7]">{role}</p>
      </div>
    </div>
  );
};

export default function PengajarCard({ lecture, assistants }: PengajarCardProps) {
  const lectureName = typeof lecture === "string" ? lecture : lecture?.name;
  const lectureNpp = typeof lecture === "string" ? "" : lecture?.npp || "";
  const lectureImage = typeof lecture === "string" ? undefined : lecture?.image;

  return (
    <div className="bg-white border border-gray-200 rounded-[14px] overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200">
        <span className="inline-flex items-center gap-1.5 bg-[#1E3A8A] text-white text-sm font-medium px-3 py-[5px] rounded-md">
          <svg
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
          </svg>
          Informasi Pengajar
        </span>
      </div>

      <div className="px-4">
        {lectureName && (
          <TeacherItem
            name={lectureName}
            id={lectureNpp}
            image={lectureImage}
            role="Dosen Pengampu"
            isLast={!assistants?.length}
          />
        )}

        {assistants?.map((assistant, index) => (
          <TeacherItem
            key={assistant.id}
            name={assistant.name}
            id={assistant.nim || ""}
            image={assistant.image}
            role="Asisten"
            isLast={index === assistants.length - 1}
          />
        ))}
      </div>
    </div>
  );
}