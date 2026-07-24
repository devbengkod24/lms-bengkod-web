"use client";

import Image from "next/image";

interface TeacherCardProps {
  lecture: {
    name: string;
    npp: string;
    image: string;
  } | null;
  assistants: {
    id: number;
    name: string;
    nim: string;
    image: string;
  }[];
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
  image: string;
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

        <p className="text-xs text-gray-400">
          {id}
        </p>

        <p className="text-xs font-medium text-[#4A7CF7]">
          {role}
        </p>
      </div>
    </div>
  );
};

const StudentClassroomTeacher = ({
  lecture,
  assistants,
}: TeacherCardProps) => {
  return (
    <div className="h-full flex flex-col">
      <h3 className="self-start inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
        <svg
          width="18"
          height="18"
          viewBox="0 0 22 22"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M11 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
            stroke="white"
            strokeWidth="1.5"
          />
          <path
            d="M3 21a8 8 0 0 1 16 0"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        Informasi Pengajar
      </h3>
      <div className="flex-1 pt-3 px-2 pb-2 border rounded-b-[12px] rounded-tr-[12px] bg-white">
        {lecture && (
          <TeacherItem
            name={lecture.name}
            id={lecture.npp}
            image={lecture.image}
            role="Dosen Pengampu"
            isLast={!assistants?.length}
          />
        )}

        {assistants?.map((assistant, index) => (
          <TeacherItem
            key={assistant.id}
            name={assistant.name}
            id={assistant.nim}
            image={assistant.image}
            role="Asisten"
            isLast={index === assistants.length - 1}
          />
        ))}

        {!lecture && !assistants?.length && (
          <p className="text-sm text-gray-400 italic py-4 text-center">
            Belum ada pengajar yang ditetapkan.
          </p>
        )}
      </div>
    </div>
  );
};

export default StudentClassroomTeacher;