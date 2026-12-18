"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  RiArticleLine,
  RiCloseLine,
  RiFileList3Line,
  RiListCheck2,
} from "@remixicon/react";
import type { TemplateCategory } from "../types";

interface Props {
  isOpen: boolean;
  basePath: string;
  onClose: () => void;
}

const OPTIONS: {
  key: TemplateCategory;
  title: string;
  desc: string;
  icon: typeof RiListCheck2;
}[] = [
  {
    key: "quiz",
    title: "Quiz",
    desc: "Kumpulan soal pilihan ganda atau evaluasi otomatis per modul.",
    icon: RiListCheck2,
  },
  {
    key: "tugas",
    title: "Tugas",
    desc: "Struktur instruksi soal, bobot poin, dan unggahan jawaban mahasiswa.",
    icon: RiFileList3Line,
  },
  {
    key: "artikel",
    title: "Artikel",
    desc: "Format materi bacaan dengan pengantar, potongan kode, dan rangkuman.",
    icon: RiArticleLine,
  },
];

export function CreateTemplateModal({ isOpen, basePath, onClose }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<TemplateCategory>("quiz");

  if (!isOpen) return null;

  const handleContinue = () => {
    onClose();
    router.push(`${basePath}/builder?category=${selected}`);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-template-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-6 py-5">
          <div>
            <h2 id="create-template-title" className="!text-lg !font-bold !leading-6 text-ink">
              Buat template baru
            </h2>
            <p className="mt-1 !text-xs text-muted-foreground">
              Pilih jenis template yang ingin disusun
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="inline-grid size-8 place-items-center rounded-lg border border-line bg-white text-muted-foreground hover:bg-slate-100 hover:text-ink"
          >
            <RiCloseLine size={18} aria-hidden />
          </button>
        </div>

        <div className="space-y-3 p-6" role="radiogroup" aria-label="Jenis template">
          {OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = selected === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(opt.key)}
                className={`flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3.5 text-left transition-colors ${
                  active
                    ? "border-2 border-navy800 bg-navy50/50"
                    : "border border-line bg-white hover:border-lineStrong"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 inline-grid size-9 shrink-0 place-items-center rounded-lg border ${
                      active
                        ? "border-navy100 bg-navy50 text-navy800"
                        : "border-line bg-slate-50 text-muted-foreground"
                    }`}
                  >
                    <Icon size={18} aria-hidden />
                  </span>
                  <div>
                    <p className="!text-sm !font-bold text-ink">{opt.title}</p>
                    <p className="mt-0.5 !text-xs text-muted-foreground">{opt.desc}</p>
                  </div>
                </div>

                <span
                  className={`inline-grid size-4 shrink-0 place-items-center rounded-full border ${
                    active ? "border-navy800 bg-navy800" : "border-lineStrong bg-white"
                  }`}
                >
                  {active && <span className="size-1.5 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-line bg-slate-50/70 px-6 py-4 text-[13px]">
          <button
            type="button"
            onClick={onClose}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleContinue}
            className="h-[38px] rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy700"
          >
            Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
}
