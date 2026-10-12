"use client";
import Link from "next/link";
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

interface PertemuanSectionProps {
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

        {/* Daftar Pertemuan */}
        <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">
              Daftar Pertemuan
            </h3>
          </div>

          {isMobile ? (
            <div className="p-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {presences.map((presence, index) => (
                <div
                  key={presence.id}
                  className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-300 hover:border-[#1E3A8A]/30 transform hover:-translate-y-1"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-[#1E3A8A]/10 p-2 rounded-lg">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            stroke="#1E3A8A"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-[#1E3A8A] text-sm">
                          Pertemuan {presence.week}
                        </p>
                        <p className="text-xs text-gray-500">
                          {presence.presence_date_formatted}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        presence.attendance_count > 0
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {presence.attendance_count} hadir
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`${kelasItem.classroom.id}/${presence.id}`}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#1E3A8A] text-white py-2 rounded-lg text-xs font-medium"
                    >
                      Masuk
                    </Link>
                    <button
                      onClick={() => onOpenModal("edit", presence)}
                      className="p-2 bg-[#FFC150]/20 rounded-lg text-[#B8860B] hover:bg-[#FFC150]/30"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor">
                        <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                      </svg>
                    </button>
                    {role_user !== "assistant" && role_user !== "student" && (
                      <button
                        onClick={() =>
                          onOpenDeleteModal(() =>
                            onDeletePresence(String(presence.id)),
                          )
                        }
                        className="p-2 bg-red-100 rounded-lg text-red-600 hover:bg-red-200"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor">
                          <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                  <tr>
                    <th className="px-6 py-4 text-left font-medium">No</th>
                    <th className="px-6 py-4 text-left font-medium">Pertemuan</th>
                    <th className="px-6 py-4 text-left font-medium">Tanggal</th>
                    <th className="px-6 py-4 text-center font-medium">Kehadiran</th>
                    <th className="px-6 py-4 text-center font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {presences.map((presence, index) => (
                    <tr key={presence.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-6 py-4 text-[#888888]">{index + 1}</td>
                      <td className="px-6 py-4 font-semibold text-[#1E3A8A]">
                        Pertemuan {presence.week}
                      </td>
                      <td className="px-6 py-4 text-[#888888]">
                        {presence.presence_date_formatted}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          presence.attendance_count > 0
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {presence.attendance_count}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            href={`${kelasItem.classroom.id}/${presence.id}`}
                            className="flex items-center gap-1.5 bg-[#1E3A8A] text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#152A66] transition-colors"
                          >
                            Masuk
                          </Link>
                          <button
                            onClick={() => onOpenModal("edit", presence)}
                            className="p-2 bg-[#FFC150]/20 rounded-lg text-[#B8860B] hover:bg-[#FFC150]/30 transition-all"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor">
                              <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                            </svg>
                          </button>
                          {role_user !== "assistant" && role_user !== "student" && (
                            <button
                              onClick={() =>
                                onOpenDeleteModal(() =>
                                  onDeletePresence(String(presence.id)),
                                )
                              }
                              className="p-2 bg-red-100 rounded-lg text-red-600 hover:bg-red-200 transition-all"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor">
                                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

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