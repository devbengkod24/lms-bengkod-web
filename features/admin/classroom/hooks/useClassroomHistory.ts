"use client";

import React from "react";
import { toast } from "react-toastify";
import type { ClassroomData } from "@/app/interface/Kelas";
import { finishClassroomV3, reopenClassroomV3 } from "../services/classroomService";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

export function useClassroomHistory(classroomId: string, role_user: string | undefined, kelas: ClassroomData[]) {
  const [isFinishLoading, setIsFinishLoading] = React.useState(false);
  const [isReopenOpen, setIsReopenOpen] = React.useState(false);
  const [reopenEndDate, setReopenEndDate] = React.useState<string>("");
  const [isReopenLoading, setIsReopenLoading] = React.useState(false);
  const [isFinishConfirmOpen, setIsFinishConfirmOpen] = React.useState(false);

  const isAdmin = role_user === "admin";
  const firstKelasForHistory = kelas[0];
  const historyClassroom = firstKelasForHistory?.classroom as any;
  const historyIsHistory = historyClassroom?.is_history === true;
  const historyEndClass = historyClassroom?.end_class ?? null;
  const historyStartClass = historyClassroom?.start_class ?? null;
  const historyIsFree = historyClassroom?.is_free === true;
  const isPeriodBased = !historyEndClass;

  const todayISO = React.useMemo(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const minReopenDate = React.useMemo(() => {
    if (historyStartClass) {
      const startDate = new Date(historyStartClass);
      const today = new Date(todayISO);
      const candidate = startDate > today ? startDate : today;
      const yyyy = candidate.getFullYear();
      const mm = String(candidate.getMonth() + 1).padStart(2, "0");
      const dd = String(candidate.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    }
    return todayISO;
  }, [historyStartClass, todayISO]);

  const handleFinish = async () => {
    if (!classroomId) return;
    setIsFinishLoading(true);
    try {
      const response = await finishClassroomV3(classroomId);
      toast.success(getApiSuccessMessage(response, "Kelas berhasil diselesaikan"), { icon: false });
      setIsFinishConfirmOpen(false);
      if (typeof window !== "undefined") window.location.reload();
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, "Gagal menyelesaikan kelas"), { icon: false });
    }
    setIsFinishLoading(false);
  };

  const handleOpenReopen = () => {
    setReopenEndDate(minReopenDate);
    setIsReopenOpen(true);
  };

  const handleReopen = async () => {
    if (!classroomId) return;
    if (!reopenEndDate) {
      toast.error("Tanggal end_class wajib diisi", { icon: false });
      return;
    }
    setIsReopenLoading(true);
    try {
      const response = await reopenClassroomV3(classroomId, reopenEndDate);
      toast.success(getApiSuccessMessage(response, "Kelas berhasil dibuka kembali"), { icon: false });
      setIsReopenOpen(false);
      if (typeof window !== "undefined") window.location.reload();
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, "Gagal membuka kembali kelas"), { icon: false });
    }
    setIsReopenLoading(false);
  };

  return {
    isAdmin, historyIsFree, historyIsHistory, historyEndClass, historyStartClass, isPeriodBased,
    isFinishLoading, setIsFinishConfirmOpen, isFinishConfirmOpen, isReopenLoading, setIsReopenOpen,
    isReopenOpen, reopenEndDate, setReopenEndDate, minReopenDate, handleFinish, handleOpenReopen,
    handleReopen,
  };
}

export type ClassroomHistory = ReturnType<typeof useClassroomHistory>;
