import type { ReactNode } from "react";

export function StatePanel({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[16px] border border-gray-200 bg-white px-6 py-16 text-center text-sm text-gray-500 shadow-sm">
      {children}
    </div>
  );
}
