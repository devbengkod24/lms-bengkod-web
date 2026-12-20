"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { useLearningItems } from "../../hooks/useLearningItems";
import { useLearningPathInfo } from "../../hooks/useLearningPathInfo";
import type { DetailTab, LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";
import Link from "next/link";
import { RiAddLine } from "@remixicon/react";
import { primary, StatePanel } from "../StatePanel";
import { LearningItemList } from "./LearningItemList";
import { DeleteLearningItemModal, SortLearningItemsModal } from "./LearningItemModals";
import { LearningPathHero } from "./LearningPathHero";
import { LearningPathInfoTab } from "./LearningPathInfoTab";

const INFO_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi detail learning path belum termuat. Ini bukan berarti learning path belum punya deskripsi. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Detail learning path tidak berhasil dimuat",
    description:
      "Learning path ini mungkin sudah dihapus, server sedang bermasalah, atau akun ini tidak punya akses. Coba lagi, atau kembali ke daftar.",
  },
};

export function LearningPathDetail() {
  const params = useParams<{ id?: string }>();
  const learningPathId = Number(params?.id);
  const listUrl = `/dashboard/${useDashboardRouteRole()}/learning-path`;
  const [activeTab, setActiveTab] = useState<DetailTab>("items");
  const { info, isLoading: infoLoading, loadError: infoError, retry: retryInfo } = useLearningPathInfo(learningPathId);
  const { items, isLoading: itemsLoading, loadError: itemsError, retry: retryItems, previewRoutes, handleDragEnd, remove, sort } =
    useLearningItems(learningPathId);
  const itemCount = itemsError || itemsLoading ? null : items.length;
  const moduleCount = itemCount && items.every(item => typeof item.course?.module_count === "number")
    ? items.reduce((sum, item) => sum + item.course.module_count, 0)
    : null;
  const tabClass = "min-h-14 cursor-pointer border-b-2 border-transparent text-sm text-muted-foreground hover:text-navy800 aria-pressed:border-navy700 aria-pressed:font-semibold aria-pressed:text-navy800";

  return (
    <section className="min-w-0 space-y-5 text-ink">
      {infoError ? (
        <StatePanel>
          <LoadErrorNotice kind={infoError} {...INFO_ERROR_COPY[infoError]} busy={infoLoading} onRetry={retryInfo} backHref={listUrl} />
        </StatePanel>
      ) : infoLoading ? (
        <StatePanel><p role="status">Memuat detail learning path...</p></StatePanel>
      ) : (
        <>
          <LearningPathHero info={info} moduleCount={moduleCount} itemCount={itemCount} id={learningPathId} listUrl={listUrl}
            onTrailer={() => setActiveTab("detail")} />
          <div className="rounded-xl border border-line bg-white">
            <div className="flex flex-wrap items-center gap-x-5 border-b border-line px-5">
              <button className={tabClass} aria-pressed={activeTab === "items"} onClick={() => setActiveTab("items")}>
                Alur Kursus {itemCount !== null && <span className="ml-1 rounded-md bg-navy50 px-2 py-1 text-xs text-navy800">{itemCount}</span>}
              </button>
              <button className={tabClass} aria-pressed={activeTab === "detail"} onClick={() => setActiveTab("detail")}>
                Deskripsi Lengkap
              </button>
              {activeTab === "items" && (
                <div className="ml-auto flex flex-wrap items-center gap-3 py-2">
                  {itemCount > 1 && <p className="!text-xs text-muted-foreground">Seret kursus untuk mengubah urutan belajar.</p>}
                  <Link className={primary} href={`${learningPathId}/tambah`}><RiAddLine size={16} aria-hidden />Tambah Kursus</Link>
                </div>
              )}
            </div>
            <div className="p-3 sm:p-5">
              {activeTab === "items" ? (
                <LearningItemList items={items} isLoading={itemsLoading} loadError={itemsError} onRetry={retryItems}
                  previewRoutes={previewRoutes} learningPathId={learningPathId} onDelete={remove.open} onDragEnd={handleDragEnd} />
              ) : <LearningPathInfoTab info={info} />}
            </div>
          </div>
        </>
      )}
      <DeleteLearningItemModal isOpen={remove.isOpen} onClose={remove.close} onConfirm={remove.confirm} />
      <SortLearningItemsModal isOpen={sort.isOpen} onClose={sort.close} onConfirm={sort.confirm} />
      <ToastContainer />
    </section>
  );
}
