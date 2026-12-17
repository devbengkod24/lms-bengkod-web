"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { useLearningItems } from "../../hooks/useLearningItems";
import { useLearningPathInfo } from "../../hooks/useLearningPathInfo";
import type { DetailTab, LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";
import { StatePanel } from "../StatePanel";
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
  const params = useParams<{ user?: string; id?: string }>();
  const learningPathId = Number(params?.id);
  const listUrl = `/dashboard/${params?.user || "admin"}/learning-path`;
  const [activeTab, setActiveTab] = useState<DetailTab>("detail");
  const { info, isLoading: infoLoading, loadError: infoError, retry: retryInfo } = useLearningPathInfo(learningPathId);
  const { items, isLoading: itemsLoading, loadError: itemsError, retry: retryItems, previewRoutes, handleDragEnd, remove, sort } =
    useLearningItems(learningPathId);
  // Daftar yang gagal dimuat bukan berarti 0 kursus.
  const itemCount = itemsError ? null : items.length;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      <LearningPathHero info={info} itemCount={itemCount} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === "items" && (
        <LearningItemList
          items={items}
          isLoading={itemsLoading}
          loadError={itemsError}
          onRetry={retryItems}
          previewRoutes={previewRoutes}
          learningPathId={learningPathId}
          onDelete={remove.open}
          onDragEnd={handleDragEnd}
        />
      )}

      {activeTab === "detail" &&
        (infoError ? (
          <StatePanel>
            <LoadErrorNotice
              kind={infoError}
              {...INFO_ERROR_COPY[infoError]}
              busy={infoLoading}
              onRetry={retryInfo}
              backHref={listUrl}
            />
          </StatePanel>
        ) : infoLoading ? (
          <StatePanel>
            <p>Memuat detail learning path...</p>
          </StatePanel>
        ) : (
          <LearningPathInfoTab info={info} itemCount={itemCount} learningPathId={learningPathId} />
        ))}

      <DeleteLearningItemModal isOpen={remove.isOpen} onClose={remove.close} onConfirm={remove.confirm} />
      <SortLearningItemsModal isOpen={sort.isOpen} onClose={sort.close} onConfirm={sort.confirm} />
      <ToastContainer />
    </div>
  );
}
