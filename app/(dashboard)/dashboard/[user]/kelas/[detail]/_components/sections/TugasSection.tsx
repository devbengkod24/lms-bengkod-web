"use client";
import Link from "next/link";
import { Assignment, ClassroomData } from "@/app/interface/Kelas";
import Pagination from "@/app/component/general/PaginationCustom";
import { deleteAssignmentAssistant } from "@/app/api/penugasan";

interface TugasSectionProps {
  tugas: Assignment[];
  kelasItem: ClassroomData;
  isMobile: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
  onOpenDeleteModal: (fn: () => Promise<void>) => void;
  onDeleteAssignment: (classroomId: number, assignmentId: string) => Promise<void>;
  fetchClassrooms: () => Promise<void>;
  role_user: string | undefined;
}

// Helper function for type badge color
const getTypeBadgeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case "uts":
      return "bg-purple-100 text-purple-700";
    case "uas":
      return "bg-yellow-100 text-yellow-700";
    case "task":
    default:
      return "bg-blue-100 text-blue-700";
  }
};

export default function TugasSection({
  tugas,
  kelasItem,
  isMobile,
  searchTerm,
  setSearchTerm,
  currentPage,
  setCurrentPage,
  totalPages,
  onOpenDeleteModal,
  onDeleteAssignment,
  fetchClassrooms,
  role_user,
}: TugasSectionProps) {
  return (
    <div id="tugas" className="mx-auto">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-[#1E3A8A]">Tabel Penugasan</h3>
          <p className="text-sm text-[#888888]">Kelola tugas dan penugasan kelas</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <input type="text" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} className="px-4 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A] transition-all duration-300" placeholder="Cari Tugas" />
          <Link href={{ pathname: `${kelasItem.classroom.id}/tambah-tugas`, query: { idClassroom: `${kelasItem.classroom.id}` } }} className="flex items-center gap-2 text-white text-[15px] font-medium px-4 py-2 rounded-lg shrink-0 whitespace-nowrap transition-all hover:bg-primary2 active:scale-95 bg-primary1 fill-white focus:ring-4 focus:ring-primary5 focus:outline-none">
            + Tambah Tugas
          </Link>
        </div>
      </div>

      {isMobile ? (
        <section className="flex flex-col gap-4">
          {tugas.map((tugasItem, index) => (
            <div key={tugasItem.id} className="w-full flex flex-col gap-4 border p-4 rounded-[12px] bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn" style={{ animationDelay: `${index * 150}ms` }}>
              <div className="flex flex-row gap-3">
                <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center rounded-[8px] min-w-[60px]">
                  <svg width="24" height="24" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M13.773 0.633546H22.2274C25.0407 0.633504 27.3083 0.633462 29.0916 0.877425C30.9432 1.13072 32.5023 1.67259 33.7405 2.93242C34.9788 4.19225 35.5112 5.77849 35.7603 7.66244C36 9.47703 36 11.7842 36 14.6466V31.6205C36 34.483 36 36.7901 35.7603 38.6048C35.5112 40.4887 34.9788 42.0748 33.7405 43.3348C32.5023 44.5946 30.9432 45.1365 29.0916 45.3897C27.3083 45.6335 25.0405 45.6335 22.2274 45.6335H13.7731C10.9598 45.6335 8.69215 45.6335 6.90871 45.3897C5.05708 45.1365 3.49803 44.5946 2.25983 43.3348C1.0216 42.0748 0.489036 40.4887 0.240084 38.6048C0.160473 38.0022 0.107297 37.3456 0.0717908 36.6323C-0.0086014 36.374 -0.024256 36.0919 0.0389799 35.8106C0.000326574 34.5717 0.000347216 33.1782 0.000388358 31.6205V14.6466C0.000347216 11.7842 0.000305936 9.47703 0.240084 7.66244C0.489036 5.77849 1.0216 4.19225 2.25983 2.93242C3.49803 1.67259 5.05708 1.13072 6.90869 0.877425C8.69215 0.633462 10.9598 0.633504 13.773 0.633546Z" fill="#1E3A8A" /></svg>
                </div>
                <div className="flex flex-col gap-2 flex-1">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-sm text-[#1E3A8A]">{tugasItem.title}</p>
                    <span className={`inline-block px-2 py-1 rounded-[6px] text-xs font-medium w-fit ${getTypeBadgeColor(tugasItem.type)}`}>{tugasItem.type}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap gap-2 text-xs">
                  <div className="inline-flex items-center gap-1.5 text-green-700 bg-green-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                    <svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 -960 960 960" width="12px" className="fill-current"><path d="M320-160h320v-120q0-66-47-113t-113-47q-66 0-113 47t-47 113v120ZM160-80v-80h80v-120q0-61 28.5-114.5T348-480q-51-32-79.5-85.5T240-680v-120h-80v-80h640v80h-80v120q0 61-28.5 114.5T612-480q51 32 79.5 85.5T720-280v120h80v80H160Z" /></svg>
                    <span className="font-medium">Mulai</span>
                    <span className="font-semibold">{tugasItem.start_time ? new Date(tugasItem.start_time).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</span>
                    <span className="opacity-60">•</span>
                    <span>{tugasItem.start_time ? new Date(tugasItem.start_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "-"}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-red-700 bg-red-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                    <svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 -960 960 960" width="12px" className="fill-current"><path d="M480-516q65 0 110.5-45.5T636-672v-120H324v120q0 65 45.5 110.5T480-516ZM192-96v-72h60v-120q0-59 28-109.5t78-82.5q-49-32-77.5-82.5T252-672v-120h-60v-72h576v72h-60v120q0 59-28.5 109.5T602-480q50 32 78 82.5T708-288v120h60v72H192Z" /></svg>
                    <span className="font-medium">Selesai</span>
                    <span className="font-semibold">{(tugasItem as any).end_time ? new Date((tugasItem as any).end_time).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</span>
                    <span className="opacity-60">•</span>
                    <span>{(tugasItem as any).end_time ? new Date((tugasItem as any).end_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "-"}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {role_user !== "admin" && (
                    <div className="flex-1 py-2 px-3 rounded-[6px] text-center">
                      {(() => {
                        const submitted = tugasItem.submission_summary?.submitted ?? tugasItem.student?.total_submitted ?? 0;
                        const total = tugasItem.submission_summary?.total_students ?? tugasItem.student?.student_need_to_submit ?? 0;
                        const pending = tugasItem.submission_summary?.pending_grading ?? 0;
                        const graded = tugasItem.submission_summary?.graded ?? 0;
                        const progress = total > 0 ? (submitted / total) * 100 : 0;
                        return (
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${progress === 100 ? "bg-green-500" : progress > 0 ? "bg-yellow-500" : "bg-gray-300"}`}
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                              <span className="text-xs text-[#1E3A8A] font-medium whitespace-nowrap">
                                {submitted}/{total}
                              </span>
                            </div>
                            {(pending > 0 || graded > 0) && (
                              <div className="flex items-center justify-center gap-2 text-[10px] text-gray-500">
                                {pending > 0 && <span className="text-yellow-600">⏳ {pending} belum dinilai</span>}
                                {graded > 0 && <span className="text-green-600">✓ {graded} dinilai</span>}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                  <div className="flex-1 bg-blue-100 py-2 px-3 rounded-[6px] text-center">{tugasItem.file === null ? <p className="text-xs text-blue-700">Tidak ada file</p> : <a href={tugasItem.file} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:text-blue-800 flex items-center justify-center mx-auto w-fit" title="Buka File"><svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520h200L520-800v200Z" /></svg></a>}</div>
                </div>
                <div className="flex gap-2">
                  <Link href={{ pathname: `${kelasItem.classroom.id}/tambah-tugas`, query: { idClassroom: kelasItem.classroom.id, idAssignment: tugasItem.id } }} className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none text-center">Edit</Link>
                  <button onClick={() => onOpenDeleteModal(async () => { try { await onDeleteAssignment(kelasItem.classroom.id, tugasItem.id); fetchClassrooms(); } catch {} })} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none">Hapus</button>
                  {role_user !== "admin" && (
                    <Link href={{ pathname: `${kelasItem.classroom.id}/penilaian`, query: { idClassroom: kelasItem.classroom.id, idAssignment: tugasItem.id } }} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-green-600/50 focus:outline-none text-center">Penilaian</Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <>
          <div className="overflow-x-scroll bg-white rounded-[12px] shadow-sm border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                <tr className="text-center">
                  <th className="px-6 py-4 text-left font-medium">No</th>
                  <th className="px-6 py-4 text-left font-medium">Nama Tugas</th>
                  <th className="px-6 py-4 text-center font-medium">Tanggal Mulai</th>
                  <th className="px-6 py-4 text-center font-medium">Tanggal Selesai</th>
                  <th className="px-6 py-4 text-center font-medium">Jenis</th>
                  {role_user !== "admin" && (
                    <th className="px-6 py-4 text-center font-medium">Terkumpul</th>
                  )}
                  <th className="px-6 py-4 text-center font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {tugas.length === 0 ? (
                  <tr><td colSpan={role_user === "admin" ? 7 : 8} className="px-6 py-8 text-center text-[#888888]"><div className="flex flex-col items-center gap-2"><svg width="48" height="48" viewBox="0 0 36 46" fill="none" className="opacity-30"><path fillRule="evenodd" clipRule="evenodd" d="M13.773 0.633546H22.2274C25.0407 0.633504 27.3083 0.633462 29.0916 0.877425C30.9432 1.13072 32.5023 1.67259 33.7405 2.93242C34.9788 4.19225 35.5112 5.77849 35.7603 7.66244C36 9.47703 36 11.7842 36 14.6466V31.6205C36 34.483 36 36.7901 35.7603 38.6048C35.5112 40.4887 34.9788 42.0748 33.7405 43.3348C32.5023 44.5946 30.9432 45.1365 29.0916 45.3897C27.3083 45.6335 25.0405 45.6335 22.2274 45.6335H13.7731C10.9598 45.6335 8.69215 45.6335 6.90871 45.3897C5.05708 45.1365 3.49803 44.5946 2.25983 43.3348C1.0216 42.0748 0.489036 40.4887 0.240084 38.6048C0.160473 38.0022 0.107297 37.3456 0.0717908 36.6323C-0.0086014 36.374 -0.024256 36.0919 0.0389799 35.8106C0.000326574 34.5717 0.000347216 33.1782 0.000388358 31.6205V14.6466C0.000347216 11.7842 0.000305936 9.47703 0.240084 7.66244C0.489036 5.77849 1.0216 4.19225 2.25983 2.93242C3.49803 1.67259 5.05708 1.13072 6.90869 0.877425C8.69215 0.633462 10.9598 0.633504 13.773 0.633546Z" fill="currentColor" /></svg><p>Tidak ada tugas diberikan</p></div></td></tr>
                ) : tugas.map((tugasItem, index) => (
                  <tr key={tugasItem.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4 text-[#888888]">{index + 1}</td>
                    <td className="px-6 py-4"><p className="font-semibold text-sm text-[#1E3A8A]">{tugasItem.title}</p></td>
                    <td className="px-6 py-4 text-center"><span className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs whitespace-nowrap"><svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 -960 960 960" width="12px" className="fill-current"><path d="M320-160h320v-120q0-66-47-113t-113-47q-66 0-113 47t-47 113v120ZM160-80v-80h80v-120q0-61 28.5-114.5T348-480q-51-32-79.5-85.5T240-680v-120h-80v-80h640v80h-80v120q0 61-28.5 114.5T612-480q51 32 79.5 85.5T720-280v120h80v80H160Z" /></svg><span className="font-semibold">{tugasItem.start_time ? new Date(tugasItem.start_time).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</span><span className="opacity-60">•</span><span>{tugasItem.start_time ? new Date(tugasItem.start_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "-"}</span></span></td>
                    <td className="px-6 py-4 text-center"><span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs whitespace-nowrap"><svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 -960 960 960" width="12px" className="fill-current"><path d="M480-516q65 0 110.5-45.5T636-672v-120H324v120q0 65 45.5 110.5T480-516ZM192-96v-72h60v-120q0-59 28-109.5t78-82.5q-49-32-77.5-82.5T252-672v-120h-60v-72h576v72h-60v120q0 59-28.5 109.5T602-480q50 32 78 82.5T708-288v120h60v72H192Z" /></svg><span className="font-semibold">{(tugasItem as any).end_time ? new Date((tugasItem as any).end_time).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</span><span className="opacity-60">•</span><span>{(tugasItem as any).end_time ? new Date((tugasItem as any).end_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "-"}</span></span></td>
                    <td className="px-6 py-4 text-center"><span className={`px-3 py-1 rounded-[6px] text-xs font-medium ${getTypeBadgeColor(tugasItem.type)}`}>{tugasItem.type}</span></td>
                    {role_user !== "admin" && (
                      <td className="px-6 py-4 text-center">
                        {(() => {
                          const submitted = tugasItem.submission_summary?.submitted ?? tugasItem.student?.total_submitted ?? 0;
                          const total = tugasItem.submission_summary?.total_students ?? tugasItem.student?.student_need_to_submit ?? 0;
                          const pending = tugasItem.submission_summary?.pending_grading ?? 0;
                          const graded = tugasItem.submission_summary?.graded ?? 0;
                          const progress = total > 0 ? (submitted / total) * 100 : 0;
                          return (
                            <div className="flex flex-col items-center gap-1">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden max-w-[80px]">
                                  <div
                                    className={`h-full rounded-full ${progress === 100 ? "bg-green-500" : progress > 0 ? "bg-yellow-500" : "bg-gray-300"}`}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                                <span className="text-xs text-slate-600 whitespace-nowrap">
                                  {submitted} / {total}
                                </span>
                              </div>
                              {(pending > 0 || graded > 0) && (
                                <div className="flex items-center gap-2 text-[10px] text-gray-500">
                                  {pending > 0 && <span className="text-yellow-600">⏳ {pending}</span>}
                                  {graded > 0 && <span className="text-green-600">✓ {graded}</span>}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                    )}
                    <td className="px-6 py-4"><div className="flex gap-1 justify-center">
                      <Link href={{ pathname: `${kelasItem.classroom.id}/tambah-tugas`, query: { idClassroom: kelasItem.classroom.id, idAssignment: tugasItem.id } }} className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"><svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" className="fill-white"><path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg></Link>
                      <button onClick={() => onOpenDeleteModal(async () => { try { await onDeleteAssignment(kelasItem.classroom.id, tugasItem.id); fetchClassrooms(); } catch {} })} className="bg-red-500 hover:bg-red-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"><svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" className="fill-white"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" /></svg></button>
                      {role_user !== "admin" && (
                        <Link href={{ pathname: `${kelasItem.classroom.id}/penilaian`, query: { idClassroom: kelasItem.classroom.id, idAssignment: tugasItem.id, deadlineTask: tugasItem.deadline } }} className="bg-green-600 hover:bg-green-700 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-green-600/50 focus:outline-none"><svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" className="fill-white"><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h168q13-36 43.5-58t68.5-22q38 0 68.5 22t43.5 58h168q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm80-160h280v-80H280v80Zm0-160h400v-80H280v80Zm0-160h400v-80H280v80Zm200-190q13 0 21.5-8.5T510-820q0-13-8.5-21.5T480-850q-13 0-21.5 8.5T450-820q0 13 8.5 21.5T480-790Z" /></svg></Link>
                      )}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination totalPages={totalPages} currentPage={currentPage} setCurrentPage={setCurrentPage} />
        </>
      )}
    </div>
  );
}