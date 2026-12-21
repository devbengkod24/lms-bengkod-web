"use client";

import Link from "next/link";
import type { useClassroomDialogs } from "../../hooks/useClassroomDialogs";
import Modal from "@/features/shared/components/Modal";
import { ToastContainer } from "@/features/shared/toast";

export function ClassroomDialogs({
  role, isTypeModalOpen, setIsTypeModalOpen, deleteModal, closeDeleteModal, handleDeleteKelas,
}: ReturnType<typeof useClassroomDialogs>["dialogs"] & { role?: string }) {
  return (
    <>
      {/* Pilih Tipe Kelas (Free / Premium) */}
      <Modal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        title="Pilih Tipe Kelas"
      >
        <div className="p-2 sm:p-4">
          <p className="text-sm text-gray-600 mb-4 text-center">
            Silakan pilih tipe kelas yang sesuai dengan kebutuhan Anda.
          </p>
          <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
            <Link
              href={`/dashboard/${role}/kelas/tambah/free`}
              onClick={() => setIsTypeModalOpen(false)}
              className="group flex flex-col items-center justify-center gap-2 p-3 border-2 border-green-200 bg-green-50 rounded-[12px] hover:border-green-500 hover:bg-green-100 transition-all duration-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="28"
                height="28"
                className="fill-green-700 group-hover:scale-110 transition-transform"
              >
                <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.996 2.996 0 0 0-5.5-1.65l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z" />
              </svg>
              <h3 className="font-semibold text-sm text-green-900 group-hover:text-green-700">
                Kelas Free
              </h3>
            </Link>

            <Link
              href={`/dashboard/${role}/kelas/tambah/premium`}
              onClick={() => setIsTypeModalOpen(false)}
              className="group flex flex-col items-center justify-center gap-2 p-3 border-2 border-amber-300 bg-amber-50 rounded-[12px] hover:border-amber-500 hover:bg-amber-100 transition-all duration-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="28"
                height="28"
                className="fill-amber-600 group-hover:scale-110 transition-transform"
              >
                <path d="M2 19l1-10 4 4 5-9 5 9 4-4 1 10H2zm20 2H2v2h20v-2z" />
              </svg>
              <h3 className="font-semibold text-sm text-amber-900 group-hover:text-amber-700">
                Kelas Premium
              </h3>
            </Link>
          </div>
        </div>
      </Modal>

      <ToastContainer />

      {/* Modal Konfirmasi Hapus Kelas (superadmin only) */}
      <Modal
        isOpen={deleteModal.open}
        onClose={closeDeleteModal}
        title="Hapus Kelas"
      >
        <div className="p-2 sm:p-4">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" height="28px" viewBox="0 0 24 24" width="28px" className="fill-red-600">
                <path d="M0 0h24v24H0z" fill="none" />
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-[#1E2A4A] text-base">
                Hapus kelas ini?
              </p>
              <p className="text-sm text-[#7A85A3] mt-1">
                Kelas <span className="font-medium text-[#1E3A8A]">&quot;{deleteModal.classroomName}&quot;</span> akan dihapus permanen dan tidak dapat dikembalikan.
              </p>
            </div>
            <div className="flex gap-3 w-full mt-2">
              <button
                onClick={closeDeleteModal}
                className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteKelas}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-medium transition-all"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
