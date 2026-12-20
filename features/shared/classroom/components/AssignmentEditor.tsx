"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import TugasFormBuilder from "../../kursus/form-builder/TugasFormBuilder";
import type { TugasDraft } from "../../kursus/form-builder/tugas/tugasModel";
import { classroomName, createAssignment } from "../services/assignmentEditorService";
import { assignmentPayload } from "../utils/assignmentPayload";

export function AssignmentEditor() {
  const { user, detail } = useParams<{ user: string; detail: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get("idClassroom");
  const fromPreview = params.get("fromPreview") === "true";
  const role = Cookies.get("user_role") ?? "";
  const admin = role === "admin" || role === "superadmin";
  const valid = id === detail && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
  const back = `/dashboard/${user}/kelas${valid ? "/" + id : ""}`;
  const [name, setName] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    if (!valid || !role) return;
    let active = true;
    setFailed(false);
    classroomName(id, role).then(value => {
      if (active) setName(value);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id, valid, role, attempt]);

  function preview({ title, blocks, startTime, deadline, assignmentType }: TugasDraft) {
    const content = { title, blocks, startTime, deadline };
    try {
      sessionStorage.setItem("kelas_tugas_preview_new", JSON.stringify({ ...content, itemId: `temp_${Date.now()}`, classroomId: id }));
      sessionStorage.setItem("kelas_tugas_preview_new_title", title);
      localStorage.setItem("tugas_builder_new", JSON.stringify({ ...content, type: assignmentType }));
      localStorage.setItem("preview_new", "true");
      router.push(`${back}/tugas/preview?idClassroom=${id}&idAssignment=new`);
    } catch {
      toast.error("Draf tidak tersimpan. Periksa ruang penyimpanan browser.");
    }
  }

  async function save(data: TugasDraft) {
    try {
      const response = await createAssignment(admin, id, assignmentPayload(data));
      toast.success(getApiSuccessMessage(response, "Tugas berhasil ditambahkan"));
      router.replace(back);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Tugas gagal disimpan. Periksa isian dan coba lagi."));
    }
  }

  if (!valid) return (
    <div role="alert" className="rounded-xl border border-line bg-white p-5">
      <p>ID kelas tidak valid. Buka tugas dari halaman kelas.</p>
      <button type="button" className="mt-3 h-11 cursor-pointer text-navy800 hover:underline" onClick={() => router.push(back)}>Kembali ke kelas</button>
    </div>
  );

  return (
    <section className="min-w-0 text-ink">
      <TugasFormBuilder key={id} courseId={id} itemId="new" showConfigPanel showHeaderButtons
        isAdmin={admin} fromPreview={fromPreview} onCancel={() => router.push(back)} onSave={save} onPreview={preview}
        header={
          <div className="min-w-0 flex-1 basis-80 break-words">
            <h1 className="!text-[22px] font-bold leading-8 text-slate-900">Tambah Tugas Kelas</h1>
            <p className="mt-1 !text-[12.5px] leading-5 text-muted-foreground">
              Susun soal, lampiran, dan kolom jawaban untuk kelas {name || "ini"}
            </p>
            {failed ? (
              <div role="alert" className="text-xs text-danger">
                Nama kelas gagal dimuat. <button type="button" className="cursor-pointer underline" onClick={() => retry(attempt + 1)}>Coba Lagi</button>
              </div>
            ) : name === null && <span role="status" className="sr-only">Memuat nama kelas...</span>}
          </div>
        } />
      <ToastContainer />
    </section>
  );
}
