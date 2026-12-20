"use client";

import { primary } from "@/features/shared/classroom";

import { RiCheckLine, RiRestartLine } from "@remixicon/react";
import type { ClassroomHistory } from "../../hooks/useClassroomHistory";

export function ClassroomHistoryActions({ history }: { history: ClassroomHistory }) {
  if (!history.isAdmin || history.historyIsFree) return null;
  if (history.historyIsHistory) {
    return (
      <button onClick={history.handleOpenReopen} disabled={history.isReopenLoading} className={primary}>
        <RiRestartLine size={18} /> Buka Kembali
      </button>
    );
  }
  if (history.isPeriodBased) return null;
  return (
    <button onClick={() => history.setIsFinishConfirmOpen(true)} disabled={history.isFinishLoading}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-[13px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
      <RiCheckLine size={18} /> Selesaikan Kelas
    </button>
  );
}
