"use client";

import { useState } from "react";
import type { ModuleType } from "../../../types/classroomDetail";
import { ModuleList } from "./ModuleList";

interface PenilaianModulSectionProps {
  classroomId: string;
  role_user: string | undefined;
}

const MODULE_TABS: { type: ModuleType; label: string; icon: JSX.Element }[] = [
  {
    type: "QUIZ",
    label: "Quiz Modul",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1z" />
        <line x1="9" y1="9" x2="15" y2="9" />
        <line x1="9" y1="13" x2="15" y2="13" />
        <line x1="9" y1="17" x2="11" y2="17" />
      </svg>
    ),
  },
  {
    type: "ASSIGNMENT",
    label: "Assignment Modul",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
];

export default function PenilaianModulSection({ classroomId, role_user }: PenilaianModulSectionProps) {
  const [moduleType, setModuleType] = useState<ModuleType>("QUIZ");

  return (
    <div className="mt-2">
      <div className="inline-flex bg-gray-100 rounded-lg p-1 border border-gray-200 mb-6">
        {MODULE_TABS.map((tab) => (
          <button
            key={tab.type}
            onClick={() => setModuleType(tab.type)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-md font-medium text-sm ${
              moduleType === tab.type ? "bg-white text-primary1 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <ModuleList key={moduleType} moduleType={moduleType} classroomId={classroomId} role_user={role_user} />
    </div>
  );
}
