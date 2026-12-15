"use client";

import Modal from "@/features/shared/components/Modal";
import EditFormInfo from "@/features/shared/components/EditFormInfo";
import PostFormInfo from "@/features/shared/components/PostFormInfo";
import Pagination from "@/features/shared/components/PaginationCustom";
import splitTextByURL from "@/app/lib/validUrl";
import { ClassInformation } from "@/app/interface/Kelas";

interface InformasiSectionProps {
  classroomId: number;
  currentDataInfo: ClassInformation[];
  totalPagesInfo: number;
  currentPageInfo: number;
  setCurrentPageInfo: (page: number) => void;
  isModalOpen: boolean;
  selectedInformation: ClassInformation | null;
  onOpenModalInfo: (information?: ClassInformation) => void;
  onCloseModalInfo: () => void;
  onSaveInfo: (info: ClassInformation, classroomId: number) => Promise<void>;
  onUpdateInfo: (
    info: ClassInformation,
    classroomId: number,
    infoId: number,
  ) => Promise<void>;
  onOpenDeleteModal: (fn: () => Promise<void>) => void;
  onDeleteInfo: (classroomId: number, infoId: number) => Promise<void>;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function InformasiSection({
  classroomId,
  currentDataInfo,
  totalPagesInfo,
  currentPageInfo,
  setCurrentPageInfo,
  isModalOpen,
  selectedInformation,
  onOpenModalInfo,
  onCloseModalInfo,
  onSaveInfo,
  onUpdateInfo,
  onOpenDeleteModal,
  onDeleteInfo,
  onSearchChange,
}: InformasiSectionProps) {
  return (
    <div id="informasi" className="mx-auto">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-[#1E3A8A]">
            Informasi Kelas
          </h3>
          <p className="text-sm text-[#888888]">
            Kelola informasi dan pengumuman kelas
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <input
            type="text"
            onChange={onSearchChange}
            className="px-4 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A] transition-all duration-300"
            placeholder="Cari Informasi"
          />
          <button
            onClick={(e) => {
              e.preventDefault();
              onOpenModalInfo();
            }}
            className="flex items-center gap-2 text-white text-[15px] font-medium px-4 py-2 rounded-lg shrink-0 whitespace-nowrap transition-all hover:bg-primary2 active:scale-95 bg-primary1 fill-white focus:ring-4 focus:ring-primary5 focus:outline-none"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 0 24 24" width="14px" className="fill-white">
              <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
            </svg>
            <span>Tambah Informasi</span>
          </button>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        {currentDataInfo.map((informasi, index) => (
          <div
            key={informasi.id ?? index}
            className="w-full flex flex-col lg:flex-row gap-4 border p-4 rounded-[12px] bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <div className="flex flex-row gap-3 flex-1">
              <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center rounded-[8px] min-w-[60px]">
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#1E3A8A">
                  <path d="M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z" />
                </svg>
              </div>
              <div className="flex flex-col gap-2 flex-1 min-w-0">
                <h4 className=" text-[#1E3A8A] text-sm font-semibold break-words">
                  {informasi.title}
                </h4>
                {informasi.description && (
                  <div className="text-xs sm:text-sm text-[#888888] break-words">
                    {splitTextByURL(informasi.description)}
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2 lg:flex-col">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onOpenModalInfo(informasi);
                }}
                className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[8px] transition-all duration-300 hover:scale-105"
              >
                <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" className="fill-white">
                  <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                </svg>
              </button>
              <button
                onClick={() =>
                  onOpenDeleteModal(() =>
                    onDeleteInfo(classroomId, informasi.id!),
                  )
                }
                className="bg-red-500 hover:bg-red-600 p-2 rounded-[8px] transition-all duration-300 hover:scale-105"
              >
                <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" className="fill-white">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </section>

      <Modal
        title={selectedInformation?.id ? "Update Info" : "Tambah Info"}
        isOpen={isModalOpen}
        onClose={onCloseModalInfo}
      >
        {selectedInformation && selectedInformation.id ? (
          <EditFormInfo
            user={selectedInformation}
            onSave={(updatedInfo) =>
              onUpdateInfo(updatedInfo, classroomId, selectedInformation.id!)
            }
          />
        ) : (
          <PostFormInfo
            user={selectedInformation}
            onSave={(newInfo) => onSaveInfo(newInfo, classroomId)}
          />
        )}
      </Modal>

      <Pagination
        totalPages={totalPagesInfo}
        currentPage={currentPageInfo}
        setCurrentPage={setCurrentPageInfo}
      />
    </div>
  );
}
