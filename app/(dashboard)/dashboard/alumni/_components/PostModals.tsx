"use client";

import React, { useEffect, useRef, useState } from "react";
import { type ActivityPost } from "./postsData";

export interface PostModalData {
  content: string;
  imageUrl?: string;
  visibility: "Semua orang" | "Pengikut";
}

interface PostModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: PostModalData) => void;
  authorName?: string;
  authorAvatar?: string;
  authorHeadline?: string;
  initialData?: PostModalData | null;
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

export default function PostModal({
  open,
  onClose,
  onSave,
  initialData = null,
}: PostModalProps) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [visibility, setVisibility] = useState<"Semua orang" | "Pengikut">("Semua orang");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      if (initialData) {
        setContent(initialData.content || "");
        setImageUrl(initialData.imageUrl || "");
        setVisibility(initialData.visibility || "Semua orang");
      } else {
        setContent("");
        setImageUrl("");
        setVisibility("Semua orang");
      }
    }
  }, [open, initialData]);

  if (!open) return null;

  const isEdit = Boolean(initialData);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert("Ukuran berkas gambar maksimal 8MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === "string") {
        setImageUrl(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl) return;
    onSave({
      content: content.trim(),
      imageUrl: imageUrl.trim() || undefined,
      visibility,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-post-title"
        noValidate
        autoComplete="off"
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 id="add-post-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            {isEdit ? "Edit postingan" : "Tambah postingan"}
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

        {/* BODY (BERBENTUK KOTAK-KOTAK ISIAN PERSIS TAMBAH PROYEK) */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
          {/* KOTAK 1: VISIBILITAS */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="post-visibility" className="block text-[14px] font-medium text-gray-700">
                Visibilitas <span className="text-red-500 font-bold">*</span>
              </label>
            </div>
            <div className="relative">
              <select
                id="post-visibility"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as "Semua orang" | "Pengikut")}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white text-[14px] text-gray-900 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 cursor-pointer appearance-none pr-10"
              >
                <option value="Semua orang">Semua orang (Bisa dilihat siapa saja)</option>
                <option value="Pengikut">Pengikut (Hanya pengikut Anda)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400">
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          {/* KOTAK 2: KETERANGAN (DESKRIPSI) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="post-content" className="block text-[14px] font-medium text-gray-700">
                Keterangan <span className="text-red-500 font-bold">*</span>
              </label>
            </div>
            <textarea
              id="post-content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Jelaskan detail postingan, cerita, atau pencapaian Anda..."
              style={{ resize: "none" }}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-[14px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 leading-relaxed"
            />
          </div>

          {/* KOTAK 3: MEDIA (UPLOAD GAMBAR) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-[14px] font-medium text-gray-700">
                Media
              </label>
              <span className="text-[12px] text-gray-400 tabular-nums">{imageUrl ? "1/10" : "0/10"}</span>
            </div>

            {imageUrl ? (
              <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
                <div className="relative max-w-md mx-auto rounded-lg overflow-hidden border border-gray-200 bg-white shadow-2xs">
                  <img
                    src={imageUrl}
                    alt="Pratinjau media"
                    className="w-full max-h-[260px] object-contain"
                  />
                </div>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-[13px] font-semibold text-gray-700 transition-colors cursor-pointer"
                  >
                    Ganti media
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="px-4 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    Hapus media
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  id="btn-add-post-media"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-full border border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-[14px] font-semibold text-gray-700 transition-colors flex items-center gap-2 cursor-pointer shadow-2xs"
                >
                  <span className="text-lg leading-none">+</span>
                  <span>Tambahkan media</span>
                </button>
                <p className="text-[12px] text-gray-400 mt-2">
                  Belum ada media. Tambahkan tautan atau gambar untuk postingan Anda.
                </p>
              </div>
            )}

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleImageFileChange}
            />
          </div>
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            id="btn-save-post"
            disabled={!content.trim() && !imageUrl}
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}

interface EditPostModalProps {
  open: boolean;
  onClose: () => void;
  posts: ActivityPost[];
  onSave: (updated: ActivityPost[]) => void;
}


function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function PencilIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
    </svg>
  );
}

export function EditPostModal({
  open,
  onClose,
  posts,
  onSave,
}: EditPostModalProps) {
  const [list, setList] = useState<ActivityPost[]>(posts);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [visibility, setVisibility] = useState<"Semua orang" | "Pengikut">("Semua orang");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setList(posts);
      if (posts.length > 0) {
        const first = posts[0];
        setSelectedId(first.id);
        setContent(first.content || "");
        setImageUrl(first.imageUrl || "");
        setVisibility(first.visibility || "Semua orang");
      } else {
        setSelectedId(null);
        setContent("");
        setImageUrl("");
        setVisibility("Semua orang");
      }
    }
  }, [open, posts]);

  if (!open) return null;

  const selectPost = (p: ActivityPost) => {
    // Simpan perubahan form saat ini ke item yang sedang aktif sebelum ganti
    if (selectedId !== null) {
      setList((prev) =>
        prev.map((item) =>
          item.id === selectedId
            ? { ...item, content, imageUrl: imageUrl || undefined, visibility }
            : item
        )
      );
    }
    setSelectedId(p.id);
    setContent(p.content || "");
    setImageUrl(p.imageUrl || "");
    setVisibility(p.visibility || "Semua orang");
  };

  const removePost = (id: number) => {
    const nextList = list.filter((item) => item.id !== id);
    setList(nextList);
    if (selectedId === id) {
      if (nextList.length > 0) {
        const next = nextList[0];
        setSelectedId(next.id);
        setContent(next.content || "");
        setImageUrl(next.imageUrl || "");
        setVisibility(next.visibility || "Semua orang");
      } else {
        setSelectedId(null);
        setContent("");
        setImageUrl("");
      }
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 8MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === "string") {
        setImageUrl(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let finalList = list;
    if (selectedId !== null) {
      finalList = list.map((item) =>
        item.id === selectedId
          ? {
              ...item,
              content: content.trim(),
              imageUrl: imageUrl.trim() || undefined,
              visibility,
            }
          : item
      );
    }
    onSave(finalList);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-post-title"
        noValidate
        autoComplete="off"
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 id="edit-post-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Edit postingan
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
          <p className="text-[14px] text-gray-500 leading-relaxed">
            Pilih postingan yang ingin diperbarui dari daftar di bawah, ubah informasinya, lalu simpan perubahan.
          </p>

          {/* LIST POSTINGAN */}
          <div className="border-b border-gray-200 pb-5">
            <h3 className="text-[14px] font-semibold text-gray-900 mb-3">
              Daftar Postingan ({list.length})
            </h3>
            {list.length === 0 ? (
              <p className="text-[14px] text-gray-400 italic py-3 text-center">Belum ada postingan.</p>
            ) : (
              <div className="space-y-2">
                {list.map((p, idx) => {
                  const active = p.id === selectedId;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                        active
                          ? "border-blue-300 bg-blue-50/70"
                          : "border-gray-200 bg-gray-50/70 hover:bg-gray-100/70"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectPost(p)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white text-[12px] font-semibold flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-medium text-gray-900 truncate">
                            {p.content || "Postingan media gambar"}
                          </p>
                          <p className="text-[12px] text-gray-500 truncate">
                            {p.date} • {p.visibility || "Semua orang"}
                          </p>
                        </div>
                        {active && (
                          <span className="ml-2 flex-shrink-0 text-[#1E3A8A]">
                            <PencilIcon className="w-4 h-4" />
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => removePost(p.id)}
                        className="ml-2 p-1.5 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer flex-shrink-0"
                        title="Hapus postingan"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* FORM EDIT ITEM TERPILIH */}
          {selectedId !== null && (
            <div className="space-y-5 pt-1">
              <div>
                <h3 className="text-[15px] font-semibold text-gray-900">Detail postingan terpilih</h3>
              </div>

              {/* KOTAK 1: VISIBILITAS */}
              <div className="space-y-1.5">
                <label htmlFor="edit-post-visibility" className="block text-[14px] font-medium text-gray-700">
                  Visibilitas <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="relative">
                  <select
                    id="edit-post-visibility"
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as "Semua orang" | "Pengikut")}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white text-[14px] text-gray-900 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 cursor-pointer appearance-none pr-10"
                  >
                    <option value="Semua orang">Semua orang (Bisa dilihat siapa saja)</option>
                    <option value="Pengikut">Pengikut (Hanya pengikut Anda)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400">
                    <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* KOTAK 2: KETERANGAN */}
              <div className="space-y-1.5">
                <label htmlFor="edit-post-content" className="block text-[14px] font-medium text-gray-700">
                  Keterangan <span className="text-red-500 font-bold">*</span>
                </label>
                <textarea
                  id="edit-post-content"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Jelaskan detail postingan, cerita, atau pencapaian Anda..."
                  style={{ resize: "none" }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-[14px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 leading-relaxed"
                />
              </div>

              {/* KOTAK 3: MEDIA (UPLOAD GAMBAR) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[14px] font-medium text-gray-700">
                    Media
                  </label>
                  <span className="text-[12px] text-gray-400 tabular-nums">{imageUrl ? "1/10" : "0/10"}</span>
                </div>

                {imageUrl ? (
                  <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
                    <div className="relative max-w-md mx-auto rounded-lg overflow-hidden border border-gray-200 bg-white shadow-2xs">
                      <img
                        src={imageUrl}
                        alt="Pratinjau media"
                        className="w-full max-h-[260px] object-contain"
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-[13px] font-semibold text-gray-700 transition-colors cursor-pointer"
                      >
                        Ganti media
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageUrl("")}
                        className="px-4 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-[13px] font-semibold transition-colors cursor-pointer"
                      >
                        Hapus media
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-full border border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-[14px] font-semibold text-gray-700 transition-colors flex items-center gap-2 cursor-pointer shadow-2xs"
                    >
                      <span className="text-lg leading-none">+</span>
                      <span>Tambahkan media</span>
                    </button>
                    <p className="text-[12px] text-gray-400 mt-2">
                      Belum ada media. Tambahkan tautan atau gambar untuk postingan Anda.
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageFileChange}
                />
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={list.length === 0}
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}
