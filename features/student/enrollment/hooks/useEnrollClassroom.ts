"use client";

import { getClassroomByPath, getStudentClassroomsV2, postAktivasiToken } from "../services/enrollment";
import { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { AvailableClassroom } from "../components/EnrollClassroomTable";

export function useEnrollClassroom(pathId: number) {
  const [classrooms, setClassrooms] = useState<AvailableClassroom[] | null>(null);
  const [selected, setSelected] = useState<AvailableClassroom | null>(null);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    let active = true;
    let loaded = false;
    let timeout: ReturnType<typeof setTimeout>;
    const categoryId = Number(Cookies.get("class_category_id"));

    if (!categoryId || !Number.isFinite(pathId) || !Cookies.get("token_enroll")) {
      setError("Sesi enroll tidak tersedia. Buka kembali tautan pendaftaran dari dosen.");
      return;
    }

    async function refresh() {
      try {
        const { data } = await getClassroomByPath(pathId, categoryId);
        if (!active) return;
        setClassrooms(Array.isArray(data) ? data : []);
        setError("");
        loaded = true;
      } catch (failure) {
        if (active && !loaded) setError(getApiErrorMessage(failure, "Daftar kelas gagal dimuat. Sistem akan mencoba kembali."));
      } finally {
        if (active) timeout = setTimeout(refresh, 5000);
      }
    }

    void refresh();
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [pathId]);

  async function activate(classroom: AvailableClassroom) {
    if (submitting.current) return;
    const token = Cookies.get("token_enroll");
    if (!token) {
      setSubmitError("Sesi enroll sudah kedaluwarsa. Buka kembali tautan pendaftaran dari dosen.");
      return;
    }

    submitting.current = true;
    setPending(true);
    setSubmitError("");
    try {
      await postAktivasiToken(classroom.id, token);
      try {
        const { data } = await getStudentClassroomsV2();
        Cookies.set("list_classroom", JSON.stringify(data));
      } catch {
        // Dashboard mengambil ulang daftar kelas setelah navigasi.
      }
      Cookies.remove("token_enroll");
      Cookies.remove("class_category_id");
      window.location.href = "/dashboard/student";
    } catch (failure) {
      setSubmitError(getApiErrorMessage(failure, "Token gagal diaktifkan. Silakan coba lagi."));
      submitting.current = false;
      setPending(false);
    }
  }

  return { classrooms, selected, setSelected, error, submitError, setSubmitError, pending, submitting, activate };
}
