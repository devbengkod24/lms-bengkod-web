"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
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
  const pathname = usePathname();
  const { loading, error, kelas, isFreeClass: isFreeClassFromHook } = model;
  if (loading) {
    if (isFreeClassFromHook === false) {
      return <SkeletonDetailKelas />;
    }
    return <SkeletonFreeDetail />;
  }
  if (error) {
    const backHref =
      model.role_user === "lecture"
        ? "/dashboard/dosen/kelas"
        : model.role_user === "assistant"
          ? "/dashboard/asisten/kelas"
          : pathname.startsWith("/dashboard/superadmin/") ? "/dashboard/superadmin/kelas" : "/dashboard/admin/kelas";
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white p-6 text-center">
        <p className="text-base font-medium text-gray-800">{error}</p>
        <Link href={backHref} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          Kembali ke Daftar Kelas
        </Link>
      </div>
    );
  }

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
