"use client";
import { Assistant } from "@/app/interface/Kelas";

interface AssistantCardProps {
  assistants: Assistant[];
  role_user: string | undefined;
  classroomId: number;
  onAdd: (assistant?: Assistant) => void;
  onDelete: (classroomId: number, assistantId: string) => Promise<void>;
}

export default function AssistantCard({
  assistants,
  role_user,
  classroomId,
  onAdd,
  onDelete,
}: AssistantCardProps) {
  const avatarGradients = [
    "linear-gradient(135deg,#1e40af,#60a5fa)",
    "linear-gradient(135deg,#7c3aed,#c084fc)",
    "linear-gradient(135deg,#0891b2,#67e8f9)",
    "linear-gradient(135deg,#16a34a,#4ade80)",
    "linear-gradient(135deg,#dc2626,#f87171)",
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-4 shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 bg-blue-900 px-4 py-2 rounded-lg">
          <svg
            width="14"
            height="14"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="text-white text-sm font-semibold">
            Informasi Asisten
          </span>
        </div>
      </div>

      {/* List */}
      <div className="flex flex-col gap-3">
        {assistants.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">
            Belum ada asisten
          </p>
        ) : (
          assistants.map((asisten, index) => {
            const gradient =
              avatarGradients[index % avatarGradients.length];

            return (
              <div
                key={asisten.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 hover:shadow-sm transition cursor-pointer"
              >
                {/* LEFT */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0"
                    style={{ background: gradient }}
                  >
                    {asisten.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>

                  <div>
                    <p className="font-semibold text-gray-800 text-sm">
                      {asisten.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {asisten.nim}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}