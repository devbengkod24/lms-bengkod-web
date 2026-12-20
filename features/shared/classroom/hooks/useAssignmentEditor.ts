"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import type { TugasDraft } from "../../kursus/form-builder/tugas/tugasModel";
import { classroomName, loadAssignment, saveAssignment } from "../services/assignmentEditorService";

function loadError(error: unknown) {
  const status = error && typeof error === "object" && "status" in error ? error.status : null;
  if (status === 403) return "Akun ini tidak punya akses untuk mengedit tugas.";
  if (status === 404) return "Tugas tidak ditemukan di kelas ini.";
  if (status === 503) return "Layanan tugas sedang tidak tersedia. Coba lagi beberapa saat lagi.";
  if (status) return "Server gagal memuat detail tugas. Coba lagi beberapa saat lagi.";
  if (error instanceof Error) return "Data tugas dari server tidak lengkap. Muat ulang sebelum mengedit.";
  return "Server tidak bisa dihubungi. Periksa koneksi internet.";
}

export function useAssignmentEditor(id: string, itemId: string, back: string) {
  const router = useRouter();
  const role = Cookies.get("user_role") ?? "";
  const admin = role === "admin" || role === "superadmin";
  const editing = itemId !== "new";
  const [name, setName] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [draft, setDraft] = useState<TugasDraft | null>(null);
  const [error, setError] = useState("");
  const [request, reload] = useState(0);

  useEffect(() => {
    if (!role) return;
    let active = true;
    setFailed(false);
    classroomName(id, role).then(value => {
      if (active) setName(value);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id, role, attempt]);

  useEffect(() => {
    if (!editing || !role) return;
    let active = true;
    setError("");
    loadAssignment(admin, id, itemId).then(data => {
      if (!active) return;
      if (data) setDraft(data);
      else setError("Tugas tidak ditemukan di kelas ini.");
    }).catch(reason => { if (active) setError(loadError(reason)); });
    return () => { active = false; };
  }, [editing, role, admin, id, itemId, request]);

  function preview({ title, blocks, startTime, deadline, assignmentType }: TugasDraft) {
    const content = { title, blocks, startTime, deadline };
    const previewId = editing ? itemId : `temp_${Date.now()}`;
    const key = `kelas_tugas_preview_${itemId}`;
    try {
      sessionStorage.setItem(key, JSON.stringify({ ...content, itemId: previewId, classroomId: id }));
      sessionStorage.setItem(`${key}_title`, title);
      localStorage.setItem(`tugas_builder_${itemId}`, JSON.stringify({ ...content, type: assignmentType }));
      localStorage.setItem(`preview_${itemId}`, "true");
      router.push(`${back}/tugas/preview?idClassroom=${id}&idAssignment=${itemId}`);
    } catch {
      toast.error("Draf tidak tersimpan. Periksa ruang penyimpanan browser.");
    }
  }

  async function save(data: TugasDraft) {
    try {
      const response = await saveAssignment(admin, id, itemId, data);
      toast.success(getApiSuccessMessage(response, editing ? "Tugas berhasil diperbarui" : "Tugas berhasil ditambahkan"));
      router.replace(back);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Tugas gagal disimpan. Periksa isian dan coba lagi."));
    }
  }

  return {
    admin, editing, draft, error, name, failed, save, preview, cancel: () => router.push(back),
    retryName: () => retry(attempt + 1), retryDetail: () => reload(request + 1),
  };
}
