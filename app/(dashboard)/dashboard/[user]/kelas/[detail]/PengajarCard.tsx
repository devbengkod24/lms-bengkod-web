"use client";
import Image from "next/image";
import { Lecturer, Assistant } from "@/app/interface/Kelas";

interface PengajarCardProps {
  lecture?: Lecturer | string;
  assistants: Assistant[];
}

export default function PengajarCard({ lecture, assistants }: PengajarCardProps) {
  // Handle lecture as string (name only) or object
  const lectureName = typeof lecture === "string" ? lecture : lecture?.name;
  const lectureNpp = typeof lecture === "string" ? "" : lecture?.npp;
  const lectureImage = typeof lecture === "string" ? undefined : lecture?.image;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 bg-blue-900 px-4 py-2 rounded-lg">
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4.40088 18.3344C4.86205 17.8179 7.02193 15.4411 7.65488 15.4411H14.3473C15.2645 15.4411 17.1369 17.4113 17.6009 18.1058M20.6009 11.1344C20.6009 16.4364 16.3028 20.7344 11.0009 20.7344C5.69894 20.7344 1.40088 16.4364 1.40088 11.1344C1.40088 5.83249 5.69894 1.53442 11.0009 1.53442C16.3028 1.53442 20.6009 5.83249 20.6009 11.1344ZM14.4397 7.86238C14.4397 6.03087 12.8936 4.53442 11.0012 4.53442C9.10879 4.53442 7.56262 6.03087 7.56262 7.86238C7.56262 9.69389 9.10879 11.1903 11.0012 11.1903C12.8935 11.1903 14.4397 9.69389 14.4397 7.86238Z"
              stroke="white"
              strokeWidth="2"
            />
          </svg>
          <span className="text-white text-sm">
            Informasi Pengajar
          </span>
        </div>
      </div>

      {/* List - vertical */}
      <div className="flex flex-col gap-3">
        {/* Dosen */}
        {lectureName && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200">
            <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-gray-200">
              {lectureImage ? (
                <Image
                  src={lectureImage}
                  alt={lectureName}
                  width={44}
                  height={44}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                  {lectureName.split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
                </div>
              )}
            </div>
            <div>
              <p className="text-gray-800 text-sm">
                {lectureName}
              </p>
              {lectureNpp && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {lectureNpp}
                </p>
              )}
              <p className="text-xs text-blue-600 mt-0.5">
                Dosen Pengampu
              </p>
            </div>
          </div>
        )}

        {/* Assistants */}
        {assistants.map((asisten) => (
          <div
            key={asisten.id}
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200"
          >
            <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-gray-200">
              {asisten.image ? (
                <Image
                  src={asisten.image}
                  alt={asisten.name}
                  width={44}
                  height={44}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                  {asisten.name?.split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
                </div>
              )}
            </div>
            <div>
              <p className="text-gray-800 text-sm">
                {asisten.name}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {asisten.nim}
              </p>
              <p className="text-xs text-blue-600 mt-0.5">
                Asisten
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
