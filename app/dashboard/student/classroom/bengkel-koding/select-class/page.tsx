"use client";
import {
  getPresences,
  getStudentClassroomDetail,
} from "@/app/api/student/dashboard";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import Button from "@/app/component/general/Button";
import { postAktivasiToken } from "@/app/api/learning-path/aktivasiToken";
import Modal from "@/app/component/general/Modal";
import Input from "@/app/component/general/Input";
import { toast } from "react-toastify";

const StudentClassroomPage = () => {
  const url = usePathname();
  const parts = url.split("/");
  const idClassroom = parts[parts.length - 1];

  Cookies.set("current_classroom_id", idClassroom);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [classroomId, setClassroomId] = useState(0);
  const [classroomTitle, setClassroomTitle] = useState("");
  const [confirmJoinClass, setConfirmJoinClass] = useState("");
  const [token, setToken] = useState("");

  useEffect(() => {
    try {
      const fetchData = async () => {
        // Get Detail Classroom
        const responseClassroom = await getStudentClassroomDetail(idClassroom);

        // Get Presences
        const responsePresences = await getPresences(Number(idClassroom));
      };

      fetchData();
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      setIsLoading(false);
    }
  }, [idClassroom]);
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
      const response = await postAktivasiToken(classroomId, token);

      // Success handling
      toast.success("Anda Berhasil Mengaktifkan Token 😁");
      setIsModalOpen(false);
      window.location.href = `./dashboard/student`;
    } catch (error) {
      // Log error and show toast message
      console.error("Failed to activate token", error);
      toast.error("Gagal Mengaktifkan Token 😔");
      setIsModalOpen(false);
    }
  };

  const dataBreadcrumb = [
    { text: "Kelas", href: "/dashboard/student" },
    { text: `Bengkel Koding` },
    { text: `learning_path_name` },
  ];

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
            required
            onChange={(e) => setToken(e.target.value)}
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
        <table className="table-fixed w-full rounded-t-[12px] overflow-hidden border">
          <thead>
            <tr className="bg-[#1E3A8A] text-white font-normal">
              <th className="text-start p-2 px-6">Kelas</th>
              <th className="text-start p-2 px-6">Hari</th>
              <th className="text-start p-2 px-6">Jam</th>
              <th className="text-start p-2 px-6">Ruang</th>
              <th className="text-start p-2 px-6">Kuota</th>
              <th className="text-start p-2 px-6"></th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-2 px-6">Kelas</td>
              <td className="py-2 px-6">Hari</td>
              <td className="py-2 px-6">Jam</td>
              <td className="py-2 px-6">Ruang</td>
              <td className="py-2 px-6">Kuota</td>
              <td className="py-2 px-6">
                <button className="bg-[#ED3E3E] py-2 px-4 text-white rounded-[12px]">
                  Penuh
                </button>
              </td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-6">Kelas</td>
              <td className="py-2 px-6">Hari</td>
              <td className="py-2 px-6">Jam</td>
              <td className="py-2 px-6">Ruang</td>
              <td className="py-2 px-6">Kuota</td>
              <td className="py-2 px-6">
                <button className="bg-[#ED3E3E] py-2 px-4 text-white rounded-[12px]">
                  Penuh
                </button>
              </td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-6">Kelas</td>
              <td className="py-2 px-6">Hari</td>
              <td className="py-2 px-6">Jam</td>
              <td className="py-2 px-6">Ruang</td>
              <td className="py-2 px-6">Kuota</td>
              <td className="py-2 px-6">
                <button
                  className="bg-[#1E3A8A] py-2 px-4 text-white rounded-[12px]
                "
                  onClick={() => handleOpenModalAktivasiToken(23, "Aku Tes")}
                >
                  Masuk
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export default StudentClassroomPage;
