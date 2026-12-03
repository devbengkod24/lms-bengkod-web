"use client";
import { useState } from "react";
import Link from "next/link";
import { Assignment } from "@/app/interface/Kelas";
import Pagination from "@/features/shared/components/PaginationCustom";

interface TugasKelasSectionProps {
  tugas: Assignment[];
  classroomId: number;
  onOpenDeleteModal: (fn: () => Promise<void>) => void;
  onDeleteAssignment: (classroomId: number, assignmentId: string) => Promise<void>;
}

const PAGE_SIZE = 5;

const CATEGORY_FILTERS = [
  { id: "all", label: "Semua" },
  { id: "task", label: "Tugas Rutin" },
  { id: "uts", label: "UTS" },
  { id: "uas", label: "UAS" },
] as const;

type CategoryFilter = (typeof CATEGORY_FILTERS)[number]["id"];

const CATEGORY_BADGE: Record<string, { label: string; className: string }> = {
  task: { label: "Tugas Rutin", className: "bg-blue-50 text-primary1 border-blue-200" },
  uts: { label: "UTS", className: "bg-purple-50 text-purple-700 border-purple-200" },
  uas: { label: "UAS", className: "bg-amber-50 text-amber-700 border-amber-200" },
};

const STATUS_BADGE = {
  upcoming: { label: "Belum Dimulai", className: "bg-primary5 text-primary1 border-primary4", dot: "bg-primary1" },
  ongoing: { label: "Sedang Berlangsung", className: "bg-green-50 text-green-700 border-green-200", dot: "bg-green-500" },
  finished: { label: "Selesai", className: "bg-neutral5 text-neutral3 border-neutral4", dot: "bg-neutral3" },
};

export const getAssignmentStatus = (startTime: string | undefined, endTime: string | undefined, now: number) => {
  if (startTime && now < new Date(startTime).getTime()) return "upcoming";
  if (endTime && now > new Date(endTime).getTime()) return "finished";
  return "ongoing";
};

export const filterAssignments = (tugas: Assignment[], search: string, category: CategoryFilter) => {
  const searched = tugas.filter((item) => item.title.toLowerCase().includes(search.trim().toLowerCase()));
  const counts = Object.fromEntries(
    CATEGORY_FILTERS.map(({ id }) => [id, id === "all" ? searched.length : searched.filter((item) => item.type === id).length])
  ) as Record<CategoryFilter, number>;
  const filtered = category === "all" ? searched : searched.filter((item) => item.type === category);
  return { counts, filtered };
};

const formatDateTime = (value: string | undefined) =>
  value
    ? new Date(value).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

export default function TugasKelasSection({
  tugas,
  classroomId,
  onOpenDeleteModal,
  onDeleteAssignment,
}: TugasKelasSectionProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [page, setPage] = useState(1);

  const { counts, filtered } = filterAssignments(tugas, search, category);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const now = Date.now();

  return (
    <div id="tugas" className="mx-auto">
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-[#1E3A8A]">Tugas &amp; Ujian Kelas</h3>
          <p className="text-sm text-slate-500 mt-1">
            Kelola penugasan, ujian tengah semester (UTS), dan ujian akhir semester (UAS)
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-72 pl-10 pr-4 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A]"
              placeholder="Cari tugas atau ujian..."
            />
          </div>
          <Link
            href={{ pathname: `${classroomId}/tambah-tugas`, query: { idClassroom: `${classroomId}` } }}
            className="flex items-center justify-center gap-2 text-white text-[15px] font-medium px-4 py-2 rounded-lg shrink-0 whitespace-nowrap hover:bg-primary2 bg-primary1 focus:ring-4 focus:ring-primary5 focus:outline-none"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Tambah Tugas / Ujian
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORY_FILTERS.map((filter) => {
          const isActive = category === filter.id;
          return (
            <button
              key={filter.id}
              onClick={() => {
                setCategory(filter.id);
                setPage(1);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold ${
                isActive ? "bg-primary1 border-primary1 text-white" : "bg-white border-neutral4 text-neutral1 hover:border-primary1"
              }`}
            >
              {filter.label}
              <span className={`px-2 py-0.5 rounded-full text-xs ${isActive ? "bg-white/20 text-white" : "bg-neutral5 text-neutral1"}`}>
                {counts[filter.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto bg-white rounded-[12px] border border-gray-200">
        <table className="w-full text-sm min-w-[960px]">
          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
            <tr className="text-xs font-semibold uppercase tracking-wider">
              <th className="px-6 py-4 text-left">No</th>
              <th className="px-6 py-4 text-left">Nama Tugas &amp; Berkas</th>
              <th className="px-6 py-4 text-center">Kategori</th>
              <th className="px-6 py-4 text-center">Periode Pengerjaan</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-center">Terkumpul</th>
              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-[#888888]">
                  {tugas.length === 0 ? "Tidak ada tugas diberikan" : "Tugas tidak ditemukan"}
                </td>
              </tr>
            ) : (
              pageItems.map((tugasItem, index) => {
                const categoryBadge = CATEGORY_BADGE[tugasItem.type];
                const status = STATUS_BADGE[getAssignmentStatus(tugasItem.start_time, tugasItem.end_time, now)];
                const submitted = tugasItem.submission_summary?.submitted ?? 0;
                const total = tugasItem.submission_summary?.total_students ?? 0;
                const progress = total > 0 ? Math.round((submitted / total) * 100) : 0;
                return (
                  <tr key={tugasItem.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4 text-[#888888]">{(currentPage - 1) * PAGE_SIZE + index + 1}</td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#1E3A8A]">{tugasItem.title}</p>
                      {tugasItem.file ? (
                        <a href={tugasItem.file} target="_blank" rel="noopener noreferrer" className="text-neutral2 hover:underline break-all">
                          {tugasItem.file.split("/").pop()}
                        </a>
                      ) : (
                        <p className="text-neutral3">Tidak ada berkas</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ${categoryBadge.className}`}>
                        {categoryBadge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 w-fit mx-auto text-[13px] whitespace-nowrap">
                        <div><span className="inline-block w-14 text-neutral3">Mulai:</span><span className="font-semibold text-[#1E3A8A]">{formatDateTime(tugasItem.start_time)}</span></div>
                        <div><span className="inline-block w-14 text-neutral3">Selesai:</span><span className="font-semibold text-[#1E3A8A]">{formatDateTime(tugasItem.end_time)}</span></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium whitespace-nowrap ${status.className}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-center gap-2 min-w-[160px]">
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-yellow-500" style={{ width: `${progress}%` }} />
                        </div>
                        <span className="font-medium text-neutral1 whitespace-nowrap">
                          {submitted} / {total} <span className="font-normal text-neutral3">({progress}%)</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1 justify-center">
                        <Link
                          href={{ pathname: `${classroomId}/edit-tugas`, query: { idClassroom: classroomId, idAssignment: tugasItem.id } }}
                          prefetch={false}
                          className="bg-amber-500 hover:bg-amber-600 p-2 rounded-[6px] focus:ring-2 focus:ring-amber-500/50 focus:outline-none"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 0 24 24" width="20px" className="fill-white"><path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg>
                        </Link>
                        <button
                          onClick={() => onOpenDeleteModal(() => onDeleteAssignment(classroomId, tugasItem.id))}
                          className="bg-red-500 hover:bg-red-600 p-2 rounded-[6px] focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 0 24 24" width="20px" className="fill-white"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" /></svg>
                        </button>
                        <Link
                          href={{ pathname: `${classroomId}/penilaian`, query: { idClassroom: classroomId, idAssignment: tugasItem.id, deadlineTask: tugasItem.deadline } }}
                          prefetch={false}
                          className="bg-green-600 hover:bg-green-700 p-2 rounded-[6px] focus:ring-2 focus:ring-green-600/50 focus:outline-none"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" className="fill-white"><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h168q13-36 43.5-58t68.5-22q38 0 68.5 22t43.5 58h168q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm80-160h280v-80H280v80Zm0-160h400v-80H280v80Zm0-160h400v-80H280v80Zm200-190q13 0 21.5-8.5T510-820q0-13-8.5-21.5T480-850q-13 0-21.5 8.5T450-820q0 13 8.5 21.5T480-790Z" /></svg>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <Pagination totalPages={totalPages} currentPage={currentPage} setCurrentPage={setPage} />
    </div>
  );
}
