"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { useLearningItems } from "../../hooks/useLearningItems";
import { useLearningPathInfo } from "../../hooks/useLearningPathInfo";
import type { DetailTab } from "../../types";
import { LearningItemList } from "./LearningItemList";
import { DeleteLearningItemModal, SortLearningItemsModal } from "./LearningItemModals";
import { LearningPathHero } from "./LearningPathHero";
import { LearningPathInfoTab } from "./LearningPathInfoTab";

export function LearningPathDetail() {
  const params = useParams<{ id?: string }>();
  const learningPathId = Number(params?.id);
  const [activeTab, setActiveTab] = useState<DetailTab>("detail");
  const info = useLearningPathInfo(learningPathId);
  const { items, previewRoutes, handleDragEnd, remove, sort } = useLearningItems(learningPathId);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      <LearningPathHero info={info} itemCount={items.length} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === "items" && (
        <LearningItemList
          items={items}
          previewRoutes={previewRoutes}
          learningPathId={learningPathId}
          onDelete={remove.open}
          onDragEnd={handleDragEnd}
        />
      )}

      {activeTab === "detail" && (
        <LearningPathInfoTab info={info} itemCount={items.length} learningPathId={learningPathId} />
      )}

      <DeleteLearningItemModal isOpen={remove.isOpen} onClose={remove.close} onConfirm={remove.confirm} />
      <SortLearningItemsModal isOpen={sort.isOpen} onClose={sort.close} onConfirm={sort.confirm} />
      <ToastContainer />
    </div>
  );
}
