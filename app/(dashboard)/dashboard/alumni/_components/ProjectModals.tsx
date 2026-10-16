"use client";

import React, { useEffect, useRef, useState } from "react";
import { SkillPicker } from "./SkillModals";
import { mediaToProjectFields, normalizeUrl, type MediaItem, projectToMediaValue } from "./mediaUtils";
import { findAlumni, findAlumniByName } from "./alumniDirectory";
import MediaPicker, { type MediaValue } from "./MediaPicker";
import ContributorPicker, { type ContributorValue } from "./ContributorPicker";

function CloseIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// ============================================================
// TIPE DATA PROYEK (selaras dengan ProjectItem di page.tsx)
// ============================================================
export interface ProjectItem {
  id: number;
  title: string;
  period: string;
  desc: string;
  tags: string[];
  contributor?: string;
  contributorId?: string;
  contributorAvatar?: string;
  /** Multi-kontributor (baru). Jika diisi, dipakai menggantikan field lama. */
  contributors?: ContributorValue[];
  linkUrl: string;
  imageUrl?: string;
  media?: MediaItem[];
}

type Draft = {
  title: string;
  period: string;
  desc: string;
  contributors: ContributorValue[];
  skills: string[];
  media: MediaValue;
};

const EMPTY: Draft = {
  title: "",
  period: "",
  desc: "",
  contributors: [],
  skills: [],
  media: { linkUrl: "", imageUrl: "" },
};

export default function AddProjectModal({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (next: ProjectItem) => void;
}) {
  const [form, setForm] = useState<Draft>(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const titleRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setForm(EMPTY);
      setTouched({});
      setSubmitted(false);
      setTimeout(() => titleRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const mediaFilled = Boolean(normalizeUrl(form.media.linkUrl) || form.media.imageUrl);
  const errors: Record<string, string> = {
    title: form.title.trim() ? "" : "Judul proyek wajib diisi.",
    period: form.period.trim() ? "" : "Periode wajib diisi.",
    desc: form.desc.trim() ? "" : "Deskripsi wajib diisi.",
    media: mediaFilled ? "" : "Isi tautan proyek atau unggah gambar.",
  };

  const showErr = (key: string) => (touched[key] || submitted ? errors[key] : "");

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    setSubmitted(true);
    if (errors.title || errors.period || errors.desc || errors.media) return;

    onSave({
      id: Date.now(),
      title: form.title.trim(),
      period: form.period.trim(),
      desc: form.desc.trim(),
      tags: form.skills.length ? form.skills : ["Umum"],
      // backward compat: pertahankan field lama dari kontributor pertama
      contributor: form.contributors[0]?.name,
      contributorId: form.contributors[0]?.id || undefined,
      contributorAvatar: form.contributors[0]?.avatarUrl || undefined,
      contributors: form.contributors,
      ...mediaToProjectFields(form.media),
    });
  };

  const inputClass = (key: string) => `
    w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all
    ${
      showErr(key)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }
  `;

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        id="modalAddProjectForm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-project-title"
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between">
          <h2 id="add-project-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Tambah proyek
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Judul */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="project-title" className="block text-[14px] font-medium text-gray-700">
                  Judul proyek <span className="text-red-500 font-bold">*</span>
                </label>
                {showErr("title") && (
                  <span className="text-[12px] text-red-600 font-medium">{showErr("title")}</span>
                )}
              </div>
              <input
                id="project-title"
                ref={titleRef}
                type="text"
                autoComplete="off"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, title: true }))}
                placeholder="Contoh: Sistem Prediksi UMKM"
                className={inputClass("title")}
              />
            </div>

            {/* Periode */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="project-period" className="block text-[14px] font-medium text-gray-700">
                  Periode <span className="text-red-500 font-bold">*</span>
                </label>
                {showErr("period") && (
                  <span className="text-[12px] text-red-600 font-medium">{showErr("period")}</span>
                )}
              </div>
              <input
                id="project-period"
                type="text"
                autoComplete="off"
                value={form.period}
                onChange={(e) => set("period", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, period: true }))}
                placeholder="Contoh: Jun 2026 – Jun 2026"
                className={inputClass("period")}
              />
            </div>

            {/* Deskripsi */}
            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <label htmlFor="project-desc" className="block text-[14px] font-medium text-gray-700">
                  Deskripsi <span className="text-red-500 font-bold">*</span>
                </label>
                {showErr("desc") && (
                  <span className="text-[12px] text-red-600 font-medium">{showErr("desc")}</span>
                )}
              </div>
              <textarea
                id="project-desc"
                rows={3}
                value={form.desc}
                onChange={(e) => set("desc", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, desc: true }))}
                placeholder="Jelaskan tujuan, teknologi, dan hasil dari proyek ini..."
                style={{ resize: "none" }}
                className={`${inputClass("desc")} leading-relaxed`}
              />
            </div>

            {/* Kontributor */}
            <div className="sm:col-span-2">
              <ContributorPicker
                id="project-contributor"
                value={form.contributors}
                onChange={(next) => set("contributors", next)}
              />
            </div>

            {/* Keahlian relevan */}
            <div className="sm:col-span-2">
              <SkillPicker
                id="project-skills"
                value={form.skills}
                onChange={(next) => set("skills", next)}
              />
            </div>

            {/* Media (Link / Gambar) */}
            <div className="sm:col-span-2 space-y-1.5">
              <MediaPicker value={form.media} onChange={(next) => set("media", next)} />
              {showErr("media") && (
                <p className="text-[12px] text-red-600 font-medium">{showErr("media")}</p>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}

function TrashIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

function PencilIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

// ============================================================
// TIPE DATA PROYEK (selaras dengan ProjectItem di page.tsx)
// `media` menyimpan daftar tautan/gambar lengkap dengan judul &
// deskripsi. linkUrl & imageUrl tetap diisi (diturunkan dari media)
// agar kartu proyek di page.tsx bekerja tanpa perubahan.
// ============================================================


// Bangun nilai kontributor dari proyek (multi). Utamakan field contributors baru;
// fallback ke field lama (contributor/contributorId) untuk backward compat.
const contributorsFromProject = (p: ProjectItem): ContributorValue[] => {
  // Data baru: sudah ada array contributors
  if (p.contributors && p.contributors.length > 0) return p.contributors;
  // Data lama: satu kontributor
  const byId = findAlumni(p.contributorId);
  if (byId) return [{ id: byId.id, name: byId.name, avatarUrl: byId.avatarUrl }];
  const byName = findAlumniByName(p.contributor);
  if (byName) return [{ id: byName.id, name: byName.name, avatarUrl: byName.avatarUrl }];
  if (p.contributor) {
    return [{ id: "", name: p.contributor, avatarUrl: p.contributorAvatar || "" }];
  }
  return [];
};

const toDraft = (p: ProjectItem): Draft => ({
  title: p.title,
  period: p.period,
  desc: p.desc,
  contributors: contributorsFromProject(p),
  skills: p.tags || [],
  media: projectToMediaValue(p),
});

export function EditProjectModal({
  open,
  projects,
  onClose,
  onSave,
}: {
  open: boolean;
  projects: ProjectItem[];
  onClose: () => void;
  onSave: (next: ProjectItem[]) => void;
}) {
  const [draftList, setDraftList] = useState<ProjectItem[]>(projects);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Draft | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const titleRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setDraftList(projects);
      const first = projects[0]?.id ?? null;
      setSelectedId(first);
      const found = projects.find((p) => p.id === first) || null;
      setForm(found ? toDraft(found) : null);
      setTouched({});
      setSubmitted(false);
    }
  }, [open, projects]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  // linkUrl / imageUrl diturunkan otomatis oleh MediaPicker dari daftar media.
  const mediaFilled = Boolean(form?.media.linkUrl || form?.media.imageUrl);
  const errors: Record<string, string> = {
    title: form?.title.trim() ? "" : "Judul proyek wajib diisi.",
    period: form?.period.trim() ? "" : "Periode wajib diisi.",
    desc: form?.desc.trim() ? "" : "Deskripsi wajib diisi.",
    media: mediaFilled ? "" : "Tambahkan minimal satu media (link atau gambar).",
  };

  const showErr = (key: string) => (touched[key] || submitted ? errors[key] : "");

  const selectProject = (p: ProjectItem) => {
    setSelectedId(p.id);
    setForm(toDraft(p));
    setTouched({});
    setSubmitted(false);
    setTimeout(() => titleRef.current?.focus(), 30);
  };

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const buildUpdated = (p: ProjectItem): ProjectItem => {
    if (!form) return p;
    return {
      ...p,
      title: form.title.trim(),
      period: form.period.trim(),
      desc: form.desc.trim(),
      tags: form.skills.length ? form.skills : ["Umum"],
      // backward compat: pertahankan field lama dari kontributor pertama
      contributor: form.contributors[0]?.name,
      contributorId: form.contributors[0]?.id || undefined,
      contributorAvatar: form.contributors[0]?.avatarUrl || undefined,
      contributors: form.contributors,
      // linkUrl, imageUrl, dan media (judul + deskripsi tiap media)
      ...mediaToProjectFields(form.media),
    };
  };

  const removeProject = (id: number) => {
    const next = draftList.filter((p) => p.id !== id);
    setDraftList(next);
    if (selectedId === id) {
      const first = next[0] ?? null;
      setSelectedId(first ? first.id : null);
      setForm(first ? toDraft(first) : null);
      setTouched({});
      setSubmitted(false);
    }
  };

  const updateSelected = () => {
    setSubmitted(true);
    if (!form || selectedId === null) return;
    if (errors.title || errors.period || errors.desc || errors.media) return;

    setDraftList((list) => list.map((p) => (p.id === selectedId ? buildUpdated(p) : p)));
    setTouched({});
    setSubmitted(false);
  };

  const submit = () => {
    setSubmitted(true);
    if (errors.title || errors.period || errors.desc || errors.media) return;
    if (!form || selectedId === null) {
      onSave(draftList);
      return;
    }
    onSave(draftList.map((p) => (p.id === selectedId ? buildUpdated(p) : p)));
  };

  const inputClass = (key: string) => `
    w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all
    ${
      showErr(key)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }
  `;

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        id="modalEditProjectForm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-project-title"
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between">
          <h2 id="edit-project-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Edit proyek
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
          <p className="text-[14.5px] text-gray-500 leading-relaxed">
            Pilih proyek yang ingin diperbarui, ubah detailnya, lalu simpan. Anda juga dapat menghapus
            proyek dari daftar.
          </p>

          {draftList.length === 0 ? (
            <p className="text-[14px] text-gray-500 italic">Belum ada proyek untuk diedit.</p>
          ) : (
            <>
              {/* Daftar pilih proyek */}
              <div className="border-b border-gray-200 pb-5">
                <h3 className="text-[14px] font-semibold text-gray-900 mb-3">
                  Proyek Anda ({draftList.length})
                </h3>
                <div className="space-y-2">
                  {draftList.map((p, idx) => {
                    const activeSel = p.id === selectedId;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                          activeSel
                            ? "border-blue-300 bg-blue-50"
                            : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectProject(p)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white text-[12px] font-semibold flex items-center justify-center flex-shrink-0">
                            {idx + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-medium text-gray-900 truncate">{p.title}</p>
                            <p className="text-[12px] text-gray-500 truncate">{p.period}</p>
                          </div>
                          {activeSel && (
                            <span className="ml-2 flex-shrink-0 text-[#1E3A8A]">
                              <PencilIcon className="w-4 h-4" />
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeProject(p.id)}
                          className="ml-2 p-1.5 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer flex-shrink-0"
                          title="Hapus proyek"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Form edit proyek terpilih */}
              {form && (
                <div className="space-y-4">
                  <h3 className="text-[14px] font-semibold text-gray-900">Detail proyek terpilih</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="edit-project-title-input" className="block text-[14px] font-medium text-gray-700">
                          Judul proyek <span className="text-red-500 font-bold">*</span>
                        </label>
                        {showErr("title") && (
                          <span className="text-[12px] text-red-600 font-medium">{showErr("title")}</span>
                        )}
                      </div>
                      <input
                        id="edit-project-title-input"
                        ref={titleRef}
                        type="text"
                        autoComplete="off"
                        value={form.title}
                        onChange={(e) => set("title", e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, title: true }))}
                        className={inputClass("title")}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="edit-project-period" className="block text-[14px] font-medium text-gray-700">
                          Periode <span className="text-red-500 font-bold">*</span>
                        </label>
                        {showErr("period") && (
                          <span className="text-[12px] text-red-600 font-medium">{showErr("period")}</span>
                        )}
                      </div>
                      <input
                        id="edit-project-period"
                        type="text"
                        autoComplete="off"
                        value={form.period}
                        onChange={(e) => set("period", e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, period: true }))}
                        className={inputClass("period")}
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <div className="flex items-center justify-between">
                        <label htmlFor="edit-project-desc" className="block text-[14px] font-medium text-gray-700">
                          Deskripsi <span className="text-red-500 font-bold">*</span>
                        </label>
                        {showErr("desc") && (
                          <span className="text-[12px] text-red-600 font-medium">{showErr("desc")}</span>
                        )}
                      </div>
                      <textarea
                        id="edit-project-desc"
                        rows={3}
                        value={form.desc}
                        onChange={(e) => set("desc", e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, desc: true }))}
                        style={{ resize: "none" }}
                        className={`${inputClass("desc")} leading-relaxed`}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <ContributorPicker
                        id="edit-project-contributor"
                        value={form.contributors}
                        onChange={(next) => set("contributors", next)}
                      />
                    </div>

                    {/* Keahlian relevan */}
                    <div className="sm:col-span-2">
                      <SkillPicker
                        id="edit-project-skills"
                        value={form.skills}
                        onChange={(next) => set("skills", next)}
                      />
                    </div>

                    {/* Media (link / gambar) */}
                    <div className="sm:col-span-2 space-y-1.5">
                      <MediaPicker value={form.media} onChange={(next) => set("media", next)} />
                      {showErr("media") && (
                        <p className="text-[12px] text-red-600 font-medium">{showErr("media")}</p>
                      )}
                    </div>
                  </div>


                </div>
              )}
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={draftList.length === 0}
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}
