"use client";

import { Suspense, type ComponentType } from "react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Pagination from "@/features/shared/components/PaginationCustom";
import Modal from "@/features/shared/components/Modal";
import Keterangan from "@/features/shared/components/Keterangan";
import { useAbsence } from "../hooks/useAbsence";
import { AbsenceHeader } from "./AbsenceHeader";
import { AbsenceStats } from "./AbsenceStats";
import { AbsenceFilters } from "./AbsenceFilters";
import { AbsenceMobileList } from "./AbsenceMobileList";
import { AbsenceTable } from "./AbsenceTable";

export type AbsenceModel = ReturnType<typeof useAbsence>;

interface Props {
  view?: ComponentType<{ model: AbsenceModel }>;
}

export function AbsenceContent(props: Props) {
  return <Suspense fallback={null}><AbsenceList {...props} /></Suspense>;
}

function AbsenceList({ view: View }: Props) {
  const model = useAbsence();
  const { stats, filters, list, isMobile, pagination, dialog } = model;

  return (
    <>
      <div className="space-y-4">
        {View ? <View model={model} /> : (
          <>
            <AbsenceHeader />
            <AbsenceStats {...stats} />
            <AbsenceFilters {...filters} />
            {isMobile ? <AbsenceMobileList {...list} /> : <AbsenceTable {...list} />}
            <Modal title="Keterangan" isOpen={dialog.isOpen} onClose={dialog.onClose}>
              <Keterangan setKeterangan={dialog.setKeterangan} onSave={dialog.onSave} />{" "}
            </Modal>
            <Pagination {...pagination} />
          </>
        )}
      </div>{" "}
      <ToastContainer />
    </>
  );
}
