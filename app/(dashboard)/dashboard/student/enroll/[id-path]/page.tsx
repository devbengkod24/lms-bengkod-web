"use client";
import Breadcrumb from "@/features/shared/components/Breadcrumb";
import { useParams } from "next/navigation";
import React, { useEffect, useState, useCallback, useRef } from "react";
import Cookies from "js-cookie";
import Button from "@/features/shared/components/Button";
import { postAktivasiToken } from "@/app/api/learning-path/aktivasiToken";
import Modal from "@/features/shared/components/Modal";
import Input from "@/features/shared/components/Input";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { getClassroomByPath } from "@/app/api/student/path";
import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

interface EnrollClassroom {
  id: number;
  name: string;
  lecture: string;
  period: string;
  class_category: string;
  description: string;
  time_start: string;
  time_end: string;
  day: string | null;
  room: string;
  quota: number;
  student_count: number | null;
  is_active: boolean;
}

const SelectClassEnrollPage = () => {
  const params = useParams<{ "id-path": string }>();
  const pathId = Number(params["id-path"]);

  const tokenEnroll = Cookies.get("token_enroll");
  const classCategoryId = Number(Cookies.get("class_category_id"));

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmJoinClass, setConfirmJoinClass] = useState("");
  const [classroomId, setClassroomId] = useState<number | null>(null);
  const [classroomTitle, setClassroomTitle] = useState<string>("");
  const dataBreadcrumb = [
    { text: "Enroll" },
    { text: `Select Learning Path`, href: `/dashboard/student/enroll/` },
    { text: `Select Classroom`, href: `/dashboard/student/enroll/${pathId}` },
  ];

  const [classrooms, setClassrooms] = useState<EnrollClassroom[]>([]);

  const handleOpenModalAktivasiToken = (
    id_classroom: number,
    title_classroom: string
  ) => {
    setIsModalOpen(true);
    setClassroomId(id_classroom);
    setClassroomTitle(title_classroom);
  };
  const handleCloseModalAktivasiToken = () => {
    setIsModalOpen(false);
  };

  const handlePostActivateToken = async () => {
    try {
      await postAktivasiToken(classroomId, tokenEnroll);
      // Success handling
      try {
        const responseListClassroom = await getStudentClassroomsV2();
        Cookies.set(
          "list_classroom",
          JSON.stringify(responseListClassroom.data)
        );
      } catch (error) {
        
      }
      Cookies.remove("token_enroll");
      Cookies.remove("class_category_id");
      setIsModalOpen(false);
      window.location.href = `/dashboard/student`;
    } catch (error: any) {
      // Log error and show toast message
      
      toast.error(getApiErrorMessage(error, "Gagal mengaktifkan token"));
      setIsModalOpen(false);
    }
  };

  const fetchAllClassroom = useCallback(async () => {
    try {
      const response = await getClassroomByPath(pathId, classCategoryId);
      setClassrooms(response.data);
      hasLoadedRef.current = true;
      setError(null);
    } catch (error) {
      // Polling berikutnya boleh gagal diam-diam selama daftar sudah pernah termuat
      if (!hasLoadedRef.current) setError(getApiErrorMessage(error, "Daftar kelas gagal dimuat. Muat ulang halaman."));
    }
    setIsLoading(false);
    return;
  }, [pathId, classCategoryId]);

  useEffect(() => {
    if (Number.isNaN(classCategoryId)) {
      setError("Sesi enroll sudah kedaluwarsa. Buka ulang link enroll dari dosen.");
      setIsLoading(false);
      return;
    }
    fetchAllClassroom();
    const interval = setInterval(() => {
      fetchAllClassroom();
    }, 5000);

    return () => clearInterval(interval);
  }, [pathId, classCategoryId, fetchAllClassroom]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg md:col-span-2" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <Breadcrumb items={dataBreadcrumb} />

      <Modal
        title="Aktivasi Token"
        isOpen={isModalOpen}
        onClose={handleCloseModalAktivasiToken}
      >
        <div className="mt-4">
          <Input
            label=""
            type="text"
            name="token"
            placeholder="Masukkan Token"
            value={tokenEnroll}
            disabled
            required
            // onChange={(e) => setToken(e.target.value)}
          />
          <p className="mb-1 text-sm">
            Konfirmasi masuk kelas dengan menginputkan judul kelas berikut:{" "}
            <b>{classroomTitle}</b>
          </p>
          <Input
            label=""
            type="text"
            name="confirmJoinClass"
            placeholder="Masukkan Judul Kelas"
            required
            onChange={(e) => setConfirmJoinClass(e.target.value)}
          />
          {classroomTitle !== confirmJoinClass ? (
            <Button
              text="Aktifkan Token"
              className="w-full hover:bg-white"
              theme="tertiary"
              disabled
            />
          ) : (
            <Button
              text="Aktifkan Token"
              className="w-full"
              onClick={handlePostActivateToken}
            />
          )}
        </div>
      </Modal>

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        <h2 className="text-2xl">Pilihan Kelas</h2>

        {/* Mobile View - Card Layout */}
        <div className="block md:hidden space-y-4">
          {classrooms.map((classroom, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 shadow-sm bg-white"
            >
              <h3 className="font-semibold text-lg mb-3 text-[#1E3A8A]">
                {classroom.name}
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Hari:</span>
                  <span className="font-medium">{classroom.day ?? "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Jam:</span>
                  <span className="font-medium">
                    {classroom.time_start} - {classroom.time_end}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ruang:</span>
                  <span className="font-medium">{classroom.room}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Kuota:</span>
                  <span className="font-medium">
                    {classroom.student_count}/{classroom.quota}
                  </span>
                </div>
              </div>
              <div className="mt-4">
                {classroom.student_count >= classroom.quota ? (
                  <button className="w-full bg-[#ED3E3E] py-2 px-4 text-white rounded-lg font-medium">
                    Penuh
                  </button>
                ) : (
                  <button
                    className="w-full bg-[#1E3A8A] py-2 px-4 text-white rounded-lg font-medium"
                    onClick={() =>
                      handleOpenModalAktivasiToken(classroom.id, classroom.name)
                    }
                  >
                    Masuk
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View - Table Layout */}
        <div className="hidden md:block overflow-x-auto">
          <table className="table-fixed w-full rounded-t-[12px] overflow-hidden border">
            <thead>
              <tr className="bg-[#1E3A8A] text-white font-normal">
                <th className="text-start p-2 px-6">Kelas</th>
                <th className="text-start p-2 px-6">Hari</th>
                <th className="text-start p-2 px-6">Jam</th>
                <th className="text-start p-2 px-6">Ruang</th>
                <th className="text-start p-2 px-6">Kuota</th>
                {/* <th className="text-start p-2 px-6">Terisi</th> */}
                <th className="text-start p-2 px-6"></th>
              </tr>
            </thead>
            <tbody>
              {classrooms.map((classroom, index) => (
                <tr key={index} className="border">
                  <td className="py-2 px-6">{classroom.name}</td>
                  <td className="py-2 px-6">{classroom.day ?? "-"}</td>
                  <td className="py-2 px-6">
                    {classroom.time_start} - {classroom.time_end}
                  </td>
                  <td className="py-2 px-6">{classroom.room}</td>
                  <td className="py-2 px-6">
                    {classroom.student_count}/{classroom.quota}
                  </td>
                  <td className="py-2 px-6">
                    {classroom.student_count >= classroom.quota ? (
                      <button className="bg-[#ED3E3E] py-2 px-4 text-white rounded-[12px]">
                        Penuh
                      </button>
                    ) : (
                      <button
                        className="bg-[#1E3A8A] py-2 px-4 text-white rounded-[12px]"
                        onClick={() =>
                          handleOpenModalAktivasiToken(
                            classroom.id,
                            classroom.name
                          )
                        }
                      >
                        Masuk
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ToastContainer />
    </>
  );
};

export default SelectClassEnrollPage;
