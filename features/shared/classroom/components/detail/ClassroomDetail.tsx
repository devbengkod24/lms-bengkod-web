"use client";

import type { ReactNode } from "react";
import "react-toastify/dist/ReactToastify.css";
import SkeletonFreeDetail from "@/features/shared/skeletons/SkeletonFreeDetail";
import SkeletonDetailKelas from "@/features/shared/skeletons/SkeletonDetailKelas";
import type { ClassroomDetailModel } from "../../hooks/useClassroomDetail";
import FreeClassDetailView from "./FreeClassDetailView";
import PremiumClassDetailView from "./PremiumClassDetailView";

interface Props {
  model: ClassroomDetailModel;
  adminPremium: ReactNode;
  assistantPremium: ReactNode;
  lecturerPremium: ReactNode;
  dialogs: ReactNode;
}

export function ClassroomDetail({ model, adminPremium, assistantPremium, lecturerPremium, dialogs }: Props) {
  const { loading, error, kelas, isFreeClass: isFreeClassFromHook } = model;
  if (loading) {
    if (isFreeClassFromHook === false) {
      return <SkeletonDetailKelas />;
    }
    return <SkeletonFreeDetail />;
  }
  if (error) return <p>{model.role_user === "lecture" ? error : "Kelas Tidak ditemukan"}</p>;

  const firstKelas = kelas[0];
  const isFreeClass = (firstKelas?.classroom as any)?.is_free === true;

  if (isFreeClass && firstKelas) {
    return <FreeClassDetailView model={model} kelasItem={firstKelas} />;
  }

  if (model.role_user === "lecture" && firstKelas) {
    return <>{lecturerPremium}{dialogs}</>;
  }

  if (model.role_user === "assistant" && firstKelas) {
    return <>{assistantPremium}{dialogs}</>;
  }

  return (
    <>
      {model.role_user === "admin" && firstKelas ? adminPremium : kelas.map((kelasItem, index) => (
        <PremiumClassDetailView key={index} model={model} kelasItem={kelasItem} />
      ))}
      {dialogs}
    </>
  );
}
