"use client";

import Link from "next/link";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { useParams, useSearchParams } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TugasFormBuilder from "../../kursus/form-builder/TugasFormBuilder";
import { useAssignmentEditor } from "../hooks/useAssignmentEditor";
import { classroomPreviewKey } from "../utils/classroomPreview";
import { clearAssignmentDraft } from "../utils/assignmentDraftStorage";
import { validAssignmentId } from "../utils/assignmentPayload";

function LoadError({ message, back, retry }: { message: string; back: string; retry?: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-line bg-white p-5 text-ink">
      <h1 className="!text-lg font-bold">Tugas tidak bisa dibuka</h1>
      <p className="mt-1 !text-sm text-danger">{message}</p>
      <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
        {retry && (
          <button type="button" className="h-11 cursor-pointer rounded-lg bg-navy800 px-4 text-white hover:bg-navy900 focus-visible:outline-navy700"
            onClick={retry}>Coba Lagi</button>
        )}
        <Link href={back} className="inline-flex h-11 items-center rounded-lg border border-lineStrong px-4 hover:bg-navy50 focus-visible:outline-navy700">
          Kembali ke kelas
        </Link>
      </div>
    </div>
  );
}

interface FormProps {
  id: string;
  itemId: string;
  back: string;
  fromPreview: boolean;
}

function AssignmentForm({ id, itemId, back, fromPreview }: FormProps) {
  const editor = useAssignmentEditor(id, itemId, back);
  const { editing, draft, name, error } = editor;
  const [storage, setStorage] = useState<"pending" | "ready" | "failed">("pending");

  // Jangan hapus pratinjau ketika pengguna kembali ke editor.
  useLayoutEffect(() => {
    try {
      clearAssignmentDraft(id, itemId, fromPreview);
      setStorage("ready");
    } catch {
      setStorage("failed");
    }
  }, [id, itemId, fromPreview]);

  if (storage === "failed") {
    return <LoadError message="Penyimpanan browser tidak bisa diakses. Izinkan penyimpanan lalu buka ulang tugas." back={back} />;
  }
  if (error) return <LoadError message={error} back={back} retry={editor.retryDetail} />;
  if (storage === "pending" || (editing && !draft)) {
    return <p role="status" className="text-sm text-muted-foreground">Memuat detail tugas...</p>;
  }

  return (
    <section className="min-w-0 text-ink">
      <TugasFormBuilder courseId={id} itemId={itemId} showConfigPanel showHeaderButtons showTypeSelector={!editing}
        classroomPreviewKey={classroomPreviewKey(id, itemId)}
        initialBlocks={draft?.blocks} initialTitle={draft?.title} initialStartTime={draft?.startTime}
        initialDeadline={draft?.deadline} assignmentType={draft?.assignmentType}
        isAdmin={editor.admin} fromPreview={fromPreview} onCancel={editor.cancel} onSave={editor.save} onPreview={editor.preview}
        header={
          <div className="min-w-0 flex-1 basis-80 break-words">
            <h1 className="!text-[22px] font-bold leading-8 text-slate-900">{editing ? "Edit" : "Tambah"} Tugas Kelas</h1>
            <p className="mt-1 !text-[12.5px] leading-5 text-muted-foreground">
              Susun soal, lampiran, dan kolom jawaban untuk kelas {name || "ini"}
            </p>
            {editor.failed ? (
              <div role="alert" className="text-xs text-danger">
                Nama kelas gagal dimuat. <button type="button" className="cursor-pointer underline" onClick={editor.retryName}>Coba Lagi</button>
              </div>
            ) : name === null && <span role="status" className="sr-only">Memuat nama kelas...</span>}
          </div>
        } />
      <ToastContainer />
    </section>
  );
}

export function AssignmentEditor({ editing = false }: { editing?: boolean }) {
  const { detail } = useParams<{ detail: string }>();
  const user = useDashboardRouteRole();
  const params = useSearchParams();
  const id = params.get("idClassroom");
  const itemId = editing ? params.get("idAssignment") : "new";
  const fromPreview = params.get("fromPreview") === "true";
  const back = `/dashboard/${user}/kelas${validAssignmentId(detail) ? "/" + detail : ""}`;
  if (!validAssignmentId(id) || id !== detail || (editing && !validAssignmentId(itemId))) {
    return <LoadError message="ID kelas atau tugas tidak valid. Buka ulang tugas dari halaman kelas." back={back} />;
  }
  return <AssignmentForm key={`${id}-${itemId}-${fromPreview}`} id={id} itemId={itemId} back={back} fromPreview={fromPreview} />;
}
