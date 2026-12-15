"use client";

import { MeetingList } from "./MeetingList";
import dynamic from "next/dynamic";
import Modal from "@/features/shared/components/Modal";
import EditForm from "@/features/shared/components/EditForm";
import PostFormPresence from "@/features/shared/components/PostFormPresence";
import { ClassroomData, Presence } from "@/app/interface/Kelas";
import type { ApexOptions } from "apexcharts";

// Lazy-load ApexChart — package ini akses `window` saat import, jadi harus di-ssr: false
const ReactApexChart = dynamic(
  () => import("react-apexcharts").then((mod) => mod.default),
  { ssr: false }
);

export interface PertemuanSectionProps {
  kelasItem: ClassroomData;
  presences: Presence[];
  chartOptions: ApexOptions;
  role_user: string | undefined;
  isMobile: boolean;
  isModalOpen: boolean;
  modalMode: "edit" | "create" | null;
  selectedMeeting: Presence | null;
  onOpenModal: (mode: "edit" | "create", presence?: Presence) => void;
  onCloseModal: () => void;
  onSaveMeeting: (meeting: Presence) => Promise<void>;
  onAddPresence: (classroomId: number, date: string) => Promise<void>;
  onOpenDeleteModal: (fn: () => Promise<void>) => void;
  onDeletePresence: (id: string) => Promise<void>;
}

export default function PertemuanSection({
  kelasItem,
  presences,
  chartOptions,
  role_user,
  isMobile,
  isModalOpen,
  modalMode,
  selectedMeeting,
  onOpenModal,
  onCloseModal,
  onSaveMeeting,
  onAddPresence,
  onOpenDeleteModal,
  onDeletePresence,
}: PertemuanSectionProps) {
  return (
    <div id="pertemuan" className="mx-auto">
      <div className="flex flex-col gap-6">
        <div className="flex gap-6 flex-col-reverse md:flex-col-reverse lg:flex-row">
          {/* Statistics Chart */}
          <div className="lg:w-[70%] w-full bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800">
                Statistik Kehadiran
              </h3>
            </div>
            <div className="p-4">
              {presences.length > 0 && (
                <div className="block">
                  <ReactApexChart
                    options={chartOptions}
                    series={chartOptions.series}
                    type="line"
                    height={180}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Kontrak Pertemuan */}
          <div className="lg:w-[30%] gap-6 mb-6 flex flex-col justify-center">
            <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-800">
                  Kontrak Pertemuan
                </h3>
              </div>
              <div className="divide-y divide-gray-100">
                <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50">
                  <span className="text-sm font-medium text-gray-600">
                    Maksimal Izin
                  </span>
                  <span className="text-sm font-semibold text-[#1E3A8A]">
                    {kelasItem.classroom.max_absent}
                  </span>
                </div>
                <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50">
                  <span className="text-sm font-medium text-gray-600">
                    Jumlah pertemuan
                  </span>
                  <span className="text-sm font-semibold text-[#1E3A8A]">
                    {presences.length}
                  </span>
                </div>
                <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50">
                  <span className="text-sm font-medium text-gray-600">
                    Pertemuan dimulai
                  </span>
                  <span className="text-sm font-semibold text-[#1E3A8A]">
                    {presences[0]?.presence_date_formatted}
                  </span>
                </div>
              </div>
            </div>

            {role_user !== "assistant" && role_user !== "student" && (
              <button
                onClick={() => onOpenModal("create")}
                className="flex items-center justify-center gap-2 py-3 px-6 bg-[#1E3A8A] text-white text-sm font-medium rounded-xl transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none shadow-lg hover:shadow-xl"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5V19M5 12H19" />
                </svg>
                Buatkan Pertemuan
              </button>
            )}
          </div>
        </div>

        <MeetingList kelasItem={kelasItem} presences={presences} isMobile={isMobile} role_user={role_user}
          onOpenModal={onOpenModal} onOpenDeleteModal={onOpenDeleteModal} onDeletePresence={onDeletePresence} />

        {/* Modal */}
        <Modal
          title={modalMode === "edit" ? "Edit Pertemuan" : "Buat Presensi Baru"}
          isOpen={isModalOpen}
          onClose={onCloseModal}
        >
          {modalMode === "edit" && selectedMeeting && (
            <EditForm user={selectedMeeting} onSave={onSaveMeeting} />
          )}
          {modalMode === "create" && (
            <PostFormPresence
              idClassroom={kelasItem.classroom.id}
              onSave={(date) => onAddPresence(kelasItem.classroom.id, date)}
            />
          )}
        </Modal>
      </div>
    </div>
  );
}
