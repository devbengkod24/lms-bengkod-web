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
import AttendanceChart from "@/app/component/general/AttendanceChart";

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

  const attendanceData = {
    data: [50, 30, 20],
    labels: ["Hadir", "Izin", "Tidak Hadir"],
    colors: ["#1e3a8a", "#f59e0b", "#dc2626"],
  };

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

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-row gap-2">
        <div className="w-1/2 flex flex-row gap-2">
          <div className="bg-[#ECF2FF] p-6 rounded-[12px]">
            <svg
              width="93"
              height="70"
              viewBox="0 0 93 70"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M90.1409 24.7994L85.7718 22.3963L46.4496 0.550721H45.969C45.7012 0.437468 45.4232 0.349698 45.1389 0.288574H44.3088H43.5223C43.2238 0.349739 42.9314 0.43747 42.6485 0.550721H42.1679L2.84578 22.3963C2.17338 22.7774 1.6141 23.33 1.22498 23.9978C0.835872 24.6656 0.630859 25.4246 0.630859 26.1975C0.630859 26.9704 0.835872 27.7294 1.22498 28.3972C1.6141 29.0649 2.17338 29.6176 2.84578 29.9986L13.7249 36.028V56.7377C13.7249 60.214 15.1059 63.5479 17.564 66.006C20.0221 68.4641 23.356 69.845 26.8323 69.845H61.7853C65.2616 69.845 68.5955 68.4641 71.0536 66.006C73.5117 63.5479 74.8926 60.214 74.8926 56.7377V36.028L83.6309 31.1346V43.6303C83.6309 44.7891 84.0912 45.9004 84.9106 46.7197C85.7299 47.5391 86.8413 47.9994 88 47.9994C89.1588 47.9994 90.2701 47.5391 91.0895 46.7197C91.9088 45.9004 92.3691 44.7891 92.3691 43.6303V28.6005C92.3678 27.8263 92.1608 27.0664 91.7693 26.3985C91.3777 25.7306 90.8158 25.1787 90.1409 24.7994ZM66.1544 56.7377C66.1544 57.8964 65.6941 59.0077 64.8747 59.8271C64.0553 60.6465 62.944 61.1068 61.7853 61.1068H26.8323C25.6735 61.1068 24.5622 60.6465 23.7428 59.8271C22.9235 59.0077 22.4632 57.8964 22.4632 56.7377V40.8777L42.1679 51.8006L42.8233 52.0627H43.2165C43.5792 52.1084 43.9461 52.1084 44.3088 52.0627C44.6714 52.1084 45.0384 52.1084 45.4011 52.0627H45.7943C46.0262 52.0138 46.248 51.9251 46.4496 51.8006L66.1544 40.8777V56.7377ZM44.3088 43.0186L13.987 26.1538L44.3088 9.28897L74.6305 26.1538L44.3088 43.0186Z"
                fill="black"
              />
            </svg>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold">Bengkel Koding</h2>
            <span className="text-sm">hari, jam, ruangan</span>
            <p className="text-xs">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis
              sodales Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              Duis sodales
            </p>
          </div>
        </div>
        <div className="w-1/2 flex flex-row gap-2">
          <table>
            <tr className="text-sm text-white font-semibold text-center">
              <td></td>
              <td className="rounded-tl-[8px] bg-[#1E3A8A] py-2 w-[60px] border-r">
                Tugas
              </td>
              <td className="bg-[#1E3A8A] py-2 w-[60px] border-r">UTS</td>
              <td className="rounded-tr-[8px] bg-[#1E3A8A] py-2 w-[60px]">
                UAS
              </td>
            </tr>
            <tr className="text-sm text-center border-b">
              <td className="rounded-tl-[8px] bg-[#1E3A8A] text-white font-semibold py-2 px-4">
                Kontrak Kuliah
              </td>
              <td className="border-r">30%</td>
              <td className="border-r">30%</td>
              <td className="border-r">30%</td>
            </tr>
            <tr className="text-sm text-center border-b">
              <td className="rounded-bl-[8px] bg-[#1E3A8A] text-white font-semibold py-2 px-4">
                Hasil Belajar
              </td>
              <td className="border-r">85</td>
              <td className="border-r">85</td>
              <td className="border-r">85</td>
            </tr>
          </table>
          <table className="rounded-t-[8px] overflow-hidden border">
            <tr className="text-sm text-white font-semibold text-center">
              <td className="bg-[#1E3A8A] py-2 w-[60px]">Nilai</td>
            </tr>
            <tr>
              <td className="text-3xl text-center font-semibold">A</td>
            </tr>
            <tr>
              <td className="text-xl text-center">85</td>
            </tr>
          </table>
        </div>
      </div>

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        <div className="flex flex-wrap gap-2 border-b">
          <button className="px-4 border-b-2 border-b-[#1E3A8A] text-[#1E3A8A]">
            Tugas
          </button>
          <button className="px-4">Kehadiran</button>
          <button className="px-4">Pengumuman</button>
          <button className="px-4">Partisipasi</button>
        </div>

        {/* section */}
        <section className="flex flex-col gap-4">
          {/* Tugas item */}
          <div className="w-full flex flex-row justify-between border p-4 rounded-[12px]">
            <div className="flex flex-row gap-2 w-3/4">
              <div className="bg-[#F0F5FE] p-6 aspect-square flex justify-center">
                <svg
                  width="36"
                  height="46"
                  viewBox="0 0 36 46"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M13.773 0.633546H22.2274C25.0407 0.633504 27.3083 0.633462 29.0916 0.877425C30.9432 1.13072 32.5023 1.67259 33.7405 2.93242C34.9788 4.19225 35.5112 5.77849 35.7603 7.66244C36 9.47703 36 11.7842 36 14.6466V31.6205C36 34.483 36 36.7901 35.7603 38.6048C35.5112 40.4887 34.9788 42.0748 33.7405 43.3348C32.5023 44.5946 30.9432 45.1365 29.0916 45.3897C27.3083 45.6335 25.0405 45.6335 22.2274 45.6335H13.7731C10.9598 45.6335 8.69215 45.6335 6.90871 45.3897C5.05708 45.1365 3.49803 44.5946 2.25983 43.3348C1.0216 42.0748 0.489036 40.4887 0.240084 38.6048C0.160473 38.0022 0.107297 37.3456 0.0717908 36.6323C-0.0086014 36.374 -0.024256 36.0919 0.0389799 35.8106C0.000326574 34.5717 0.000347216 33.1782 0.000388358 31.6205V14.6466C0.000347216 11.7842 0.000305936 9.47703 0.240084 7.66244C0.489036 5.77849 1.0216 4.19225 2.25983 2.93242C3.49803 1.67259 5.05708 1.13072 6.90869 0.877425C8.69215 0.633462 10.9598 0.633504 13.773 0.633546ZM3.1411 36.2131C3.17236 36.9536 3.22139 37.6047 3.29824 38.1864C3.50119 39.7222 3.87238 40.5354 4.44173 41.1147C5.01106 41.6941 5.81039 42.0716 7.31987 42.2782C8.87371 42.4907 10.9331 42.494 13.886 42.494H22.1144C25.0672 42.494 27.1266 42.4907 28.6806 42.2782C30.1899 42.0716 30.9893 41.6941 31.5587 41.1147C32.1279 40.5354 32.4992 39.7222 32.702 38.1864C32.8726 36.8964 32.9061 35.2643 32.9127 33.0754H21.6002V38.8959C21.6002 38.9141 21.6002 38.9327 21.6002 38.9522C21.6006 39.1852 21.601 39.5169 21.5572 39.802C21.5037 40.1502 21.3276 40.8225 20.6434 41.2315C19.9843 41.6252 19.3396 41.4789 19.0333 41.382C18.7663 41.2974 18.4733 41.1555 18.2549 41.0498C18.2376 41.0415 18.2207 41.0333 18.2045 41.0253L15.9431 39.9324L13.6816 41.0253C13.6653 41.0333 13.6485 41.0412 13.6312 41.0498C13.4128 41.1555 13.1199 41.2974 12.8528 41.382C12.5464 41.4789 11.9018 41.6252 11.2428 41.2315C10.5584 40.8225 10.3824 40.1502 10.3289 39.802C10.2851 39.5169 10.2856 39.1852 10.2859 38.9522C10.2859 38.9327 10.286 38.9141 10.286 38.8959V33.0754H9.56141C7.54903 33.0754 6.84547 33.0888 6.30634 33.2359C4.82662 33.6393 3.64698 34.7584 3.1411 36.2131ZM13.3717 33.0754V37.6993L14.9131 36.9544C14.9168 36.9525 14.923 36.9494 14.9312 36.9452C15.032 36.8927 15.4568 36.6716 15.9431 36.6716C16.4292 36.6716 16.854 36.8927 16.955 36.9452C16.9632 36.9494 16.9692 36.9525 16.9731 36.9544L18.5145 37.6993V33.0754H13.3717ZM9.56141 29.9359C9.48083 29.9359 9.40144 29.9359 9.32321 29.9359C7.64055 29.9352 6.49237 29.9348 5.50771 30.2034C4.6273 30.4434 3.81065 30.8355 3.08607 31.3505V14.7615C3.08607 11.7571 3.08934 9.66174 3.29824 8.08077C3.50119 6.54498 3.87238 5.73167 4.44173 5.1524C5.01106 4.57314 5.81039 4.19545 7.31987 3.98898C8.87371 3.77641 10.9331 3.77308 13.886 3.77308H22.1144C25.0672 3.77308 27.1266 3.77641 28.6806 3.98898C30.1899 4.19545 30.9893 4.57314 31.5587 5.1524C32.1279 5.73167 32.4992 6.54498 32.702 8.08077C32.911 9.66174 32.9143 11.7571 32.9143 14.7615V29.9359H9.56141ZM8.22887 12.6684C8.22887 11.8015 8.91961 11.0987 9.77171 11.0987H26.2287C27.0807 11.0987 27.7715 11.8015 27.7715 12.6684C27.7715 13.5354 27.0807 14.2382 26.2287 14.2382H9.77171C8.91961 14.2382 8.22887 13.5354 8.22887 12.6684ZM8.22887 19.994C8.22887 19.1271 8.91961 18.4242 9.77171 18.4242H20.0573C20.9094 18.4242 21.6002 19.1271 21.6002 19.994C21.6002 20.8609 20.9094 21.5638 20.0573 21.5638H9.77171C8.91961 21.5638 8.22887 20.8609 8.22887 19.994Z"
                    fill="#1E3A8A"
                  />
                </svg>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex flex-row gap-2 items-center">
                  <p>Tugas 3 - Nama materi/minggu ke-x</p>
                  <span className="text-sm text-[#888888]">
                    25 Februrari 2025
                  </span>
                </div>
                <p className="text-sm">
                  Lorem ipsum dolor sit amet, consectetur consectetur
                  consectetur....
                </p>
                <div className="flex flex-row gap-1 items-center bg-[#FFC150]/25 py-1 px-4 rounded-[6px] text-xs text-[#1E3A8A] max-w-[250px]">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 10 10"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M8.66343 5.29584C8.66343 5.06573 8.47688 4.87918 8.24676 4.87918C8.01664 4.87918 7.8301 5.06573 7.8301 5.29584H8.66343ZM4.68393 2.1831C4.91405 2.1831 5.1006 1.99655 5.1006 1.76643C5.1006 1.53631 4.91405 1.34977 4.68393 1.34977V2.1831ZM6.88201 5.29584C6.88201 5.06573 6.69546 4.87918 6.46535 4.87918C6.23523 4.87918 6.04868 5.06573 6.04868 5.29584H6.88201ZM4.68393 3.94781C4.91405 3.94781 5.1006 3.76126 5.1006 3.53114C5.1006 3.30102 4.91405 3.11447 4.68393 3.11447V3.94781ZM6.55173 3.96093C6.71521 3.79898 6.71646 3.53516 6.55451 3.37168C6.39256 3.20819 6.12874 3.20695 5.96526 3.3689L6.55173 3.96093ZM4.39069 4.92869C4.22721 5.09064 4.22597 5.35446 4.38792 5.51794C4.54987 5.68143 4.81368 5.68267 4.97716 5.52072L4.39069 4.92869ZM8.62109 2.57309L8.91433 2.8691C9.02677 2.75772 9.0664 2.59224 9.0166 2.442C8.96681 2.29177 8.83619 2.18271 8.67948 2.16054L8.62109 2.57309ZM7.20399 3.97691L7.07334 4.37256C7.22213 4.42169 7.3859 4.38319 7.49722 4.27292L7.20399 3.97691ZM5.94433 2.72907L5.6511 2.43306C5.53817 2.54493 5.49873 2.7113 5.54942 2.86195L5.94433 2.72907ZM7.36144 1.32526L7.77384 1.26578C7.75138 1.11003 7.64308 0.980212 7.49387 0.930195C7.34466 0.880178 7.18001 0.918493 7.06821 1.02924L7.36144 1.32526ZM6.25925 3.66495L5.86434 3.79783C5.90616 3.92213 6.00407 4.01948 6.1286 4.0606L6.25925 3.66495ZM7.5189 2.41711L7.1065 2.47658C7.13293 2.65987 7.27716 2.80372 7.46051 2.82967L7.5189 2.41711ZM7.8301 5.29584C7.8301 7.01127 6.42522 8.40859 4.68393 8.40859V9.24192C6.87804 9.24192 8.66343 7.4789 8.66343 5.29584H7.8301ZM4.68393 8.40859C2.94264 8.40859 1.53776 7.01127 1.53776 5.29584H0.704427C0.704427 7.4789 2.48982 9.24192 4.68393 9.24192V8.40859ZM1.53776 5.29584C1.53776 3.58042 2.94264 2.1831 4.68393 2.1831V1.34977C2.48982 1.34977 0.704427 3.11279 0.704427 5.29584H1.53776ZM6.04868 5.29584C6.04868 6.03665 5.44137 6.64388 4.68393 6.64388V7.47722C5.89419 7.47722 6.88201 6.50428 6.88201 5.29584H6.04868ZM4.68393 6.64388C3.92649 6.64388 3.31918 6.03665 3.31918 5.29584H2.48584C2.48584 6.50428 3.47367 7.47722 4.68393 7.47722V6.64388ZM3.31918 5.29584C3.31918 4.55504 3.92649 3.94781 4.68393 3.94781V3.11447C3.47367 3.11447 2.48584 4.08741 2.48584 5.29584H3.31918ZM5.96526 3.3689L4.39069 4.92869L4.97716 5.52072L6.55173 3.96093L5.96526 3.3689ZM8.32786 2.27708L6.91075 3.68089L7.49722 4.27292L8.91433 2.8691L8.32786 2.27708ZM6.23757 3.02508L7.65468 1.62127L7.06821 1.02924L5.6511 2.43306L6.23757 3.02508ZM7.33463 3.58125L6.38989 3.26929L6.1286 4.0606L7.07334 4.37256L7.33463 3.58125ZM6.65416 3.53206L6.33924 2.59619L5.54942 2.86195L5.86434 3.79783L6.65416 3.53206ZM6.94904 1.38473L7.1065 2.47658L7.9313 2.35764L7.77384 1.26578L6.94904 1.38473ZM7.46051 2.82967L8.56271 2.98565L8.67948 2.16054L7.57728 2.00456L7.46051 2.82967Z"
                      fill="#1E3A8A"
                    />
                  </svg>
                  <span className="text-xs">Deadline:</span>
                  <span>1 Maret 2025, 23:59 WIB</span>
                </div>
              </div>
            </div>
            <div className="w-1/4 flex flex-col justify-between items-end">
              <span className="text-xs bg-[#327B1E]/15 text-[#327B1E] px-2 py-1">
                Sudah Dikumpulkan
              </span>
              <button className="w-24 py-1 px-2 bg-[#1E3A8A] text-white rounded-[8px]">
                Buka <span>&gt;</span>
              </button>
            </div>
          </div>
          {/* Tugas item */}
          <div className="w-full flex flex-row justify-between border p-4 rounded-[12px]">
            <div className="flex flex-row gap-2 w-3/4">
              <div className="bg-[#F0F5FE] p-6 aspect-square flex justify-center">
                <svg
                  width="36"
                  height="46"
                  viewBox="0 0 36 46"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M13.773 0.633546H22.2274C25.0407 0.633504 27.3083 0.633462 29.0916 0.877425C30.9432 1.13072 32.5023 1.67259 33.7405 2.93242C34.9788 4.19225 35.5112 5.77849 35.7603 7.66244C36 9.47703 36 11.7842 36 14.6466V31.6205C36 34.483 36 36.7901 35.7603 38.6048C35.5112 40.4887 34.9788 42.0748 33.7405 43.3348C32.5023 44.5946 30.9432 45.1365 29.0916 45.3897C27.3083 45.6335 25.0405 45.6335 22.2274 45.6335H13.7731C10.9598 45.6335 8.69215 45.6335 6.90871 45.3897C5.05708 45.1365 3.49803 44.5946 2.25983 43.3348C1.0216 42.0748 0.489036 40.4887 0.240084 38.6048C0.160473 38.0022 0.107297 37.3456 0.0717908 36.6323C-0.0086014 36.374 -0.024256 36.0919 0.0389799 35.8106C0.000326574 34.5717 0.000347216 33.1782 0.000388358 31.6205V14.6466C0.000347216 11.7842 0.000305936 9.47703 0.240084 7.66244C0.489036 5.77849 1.0216 4.19225 2.25983 2.93242C3.49803 1.67259 5.05708 1.13072 6.90869 0.877425C8.69215 0.633462 10.9598 0.633504 13.773 0.633546ZM3.1411 36.2131C3.17236 36.9536 3.22139 37.6047 3.29824 38.1864C3.50119 39.7222 3.87238 40.5354 4.44173 41.1147C5.01106 41.6941 5.81039 42.0716 7.31987 42.2782C8.87371 42.4907 10.9331 42.494 13.886 42.494H22.1144C25.0672 42.494 27.1266 42.4907 28.6806 42.2782C30.1899 42.0716 30.9893 41.6941 31.5587 41.1147C32.1279 40.5354 32.4992 39.7222 32.702 38.1864C32.8726 36.8964 32.9061 35.2643 32.9127 33.0754H21.6002V38.8959C21.6002 38.9141 21.6002 38.9327 21.6002 38.9522C21.6006 39.1852 21.601 39.5169 21.5572 39.802C21.5037 40.1502 21.3276 40.8225 20.6434 41.2315C19.9843 41.6252 19.3396 41.4789 19.0333 41.382C18.7663 41.2974 18.4733 41.1555 18.2549 41.0498C18.2376 41.0415 18.2207 41.0333 18.2045 41.0253L15.9431 39.9324L13.6816 41.0253C13.6653 41.0333 13.6485 41.0412 13.6312 41.0498C13.4128 41.1555 13.1199 41.2974 12.8528 41.382C12.5464 41.4789 11.9018 41.6252 11.2428 41.2315C10.5584 40.8225 10.3824 40.1502 10.3289 39.802C10.2851 39.5169 10.2856 39.1852 10.2859 38.9522C10.2859 38.9327 10.286 38.9141 10.286 38.8959V33.0754H9.56141C7.54903 33.0754 6.84547 33.0888 6.30634 33.2359C4.82662 33.6393 3.64698 34.7584 3.1411 36.2131ZM13.3717 33.0754V37.6993L14.9131 36.9544C14.9168 36.9525 14.923 36.9494 14.9312 36.9452C15.032 36.8927 15.4568 36.6716 15.9431 36.6716C16.4292 36.6716 16.854 36.8927 16.955 36.9452C16.9632 36.9494 16.9692 36.9525 16.9731 36.9544L18.5145 37.6993V33.0754H13.3717ZM9.56141 29.9359C9.48083 29.9359 9.40144 29.9359 9.32321 29.9359C7.64055 29.9352 6.49237 29.9348 5.50771 30.2034C4.6273 30.4434 3.81065 30.8355 3.08607 31.3505V14.7615C3.08607 11.7571 3.08934 9.66174 3.29824 8.08077C3.50119 6.54498 3.87238 5.73167 4.44173 5.1524C5.01106 4.57314 5.81039 4.19545 7.31987 3.98898C8.87371 3.77641 10.9331 3.77308 13.886 3.77308H22.1144C25.0672 3.77308 27.1266 3.77641 28.6806 3.98898C30.1899 4.19545 30.9893 4.57314 31.5587 5.1524C32.1279 5.73167 32.4992 6.54498 32.702 8.08077C32.911 9.66174 32.9143 11.7571 32.9143 14.7615V29.9359H9.56141ZM8.22887 12.6684C8.22887 11.8015 8.91961 11.0987 9.77171 11.0987H26.2287C27.0807 11.0987 27.7715 11.8015 27.7715 12.6684C27.7715 13.5354 27.0807 14.2382 26.2287 14.2382H9.77171C8.91961 14.2382 8.22887 13.5354 8.22887 12.6684ZM8.22887 19.994C8.22887 19.1271 8.91961 18.4242 9.77171 18.4242H20.0573C20.9094 18.4242 21.6002 19.1271 21.6002 19.994C21.6002 20.8609 20.9094 21.5638 20.0573 21.5638H9.77171C8.91961 21.5638 8.22887 20.8609 8.22887 19.994Z"
                    fill="#1E3A8A"
                  />
                </svg>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex flex-row gap-2 items-center">
                  <p>Tugas 3 - Nama materi/minggu ke-x</p>
                  <span className="text-sm text-[#888888]">
                    25 Februrari 2025
                  </span>
                </div>
                <p className="text-sm">
                  Lorem ipsum dolor sit amet, consectetur consectetur
                  consectetur....
                </p>
                <div className="flex flex-row gap-1 items-center bg-[#FFC150]/25 py-1 px-4 rounded-[6px] text-xs text-[#1E3A8A] max-w-[250px]">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 10 10"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M8.66343 5.29584C8.66343 5.06573 8.47688 4.87918 8.24676 4.87918C8.01664 4.87918 7.8301 5.06573 7.8301 5.29584H8.66343ZM4.68393 2.1831C4.91405 2.1831 5.1006 1.99655 5.1006 1.76643C5.1006 1.53631 4.91405 1.34977 4.68393 1.34977V2.1831ZM6.88201 5.29584C6.88201 5.06573 6.69546 4.87918 6.46535 4.87918C6.23523 4.87918 6.04868 5.06573 6.04868 5.29584H6.88201ZM4.68393 3.94781C4.91405 3.94781 5.1006 3.76126 5.1006 3.53114C5.1006 3.30102 4.91405 3.11447 4.68393 3.11447V3.94781ZM6.55173 3.96093C6.71521 3.79898 6.71646 3.53516 6.55451 3.37168C6.39256 3.20819 6.12874 3.20695 5.96526 3.3689L6.55173 3.96093ZM4.39069 4.92869C4.22721 5.09064 4.22597 5.35446 4.38792 5.51794C4.54987 5.68143 4.81368 5.68267 4.97716 5.52072L4.39069 4.92869ZM8.62109 2.57309L8.91433 2.8691C9.02677 2.75772 9.0664 2.59224 9.0166 2.442C8.96681 2.29177 8.83619 2.18271 8.67948 2.16054L8.62109 2.57309ZM7.20399 3.97691L7.07334 4.37256C7.22213 4.42169 7.3859 4.38319 7.49722 4.27292L7.20399 3.97691ZM5.94433 2.72907L5.6511 2.43306C5.53817 2.54493 5.49873 2.7113 5.54942 2.86195L5.94433 2.72907ZM7.36144 1.32526L7.77384 1.26578C7.75138 1.11003 7.64308 0.980212 7.49387 0.930195C7.34466 0.880178 7.18001 0.918493 7.06821 1.02924L7.36144 1.32526ZM6.25925 3.66495L5.86434 3.79783C5.90616 3.92213 6.00407 4.01948 6.1286 4.0606L6.25925 3.66495ZM7.5189 2.41711L7.1065 2.47658C7.13293 2.65987 7.27716 2.80372 7.46051 2.82967L7.5189 2.41711ZM7.8301 5.29584C7.8301 7.01127 6.42522 8.40859 4.68393 8.40859V9.24192C6.87804 9.24192 8.66343 7.4789 8.66343 5.29584H7.8301ZM4.68393 8.40859C2.94264 8.40859 1.53776 7.01127 1.53776 5.29584H0.704427C0.704427 7.4789 2.48982 9.24192 4.68393 9.24192V8.40859ZM1.53776 5.29584C1.53776 3.58042 2.94264 2.1831 4.68393 2.1831V1.34977C2.48982 1.34977 0.704427 3.11279 0.704427 5.29584H1.53776ZM6.04868 5.29584C6.04868 6.03665 5.44137 6.64388 4.68393 6.64388V7.47722C5.89419 7.47722 6.88201 6.50428 6.88201 5.29584H6.04868ZM4.68393 6.64388C3.92649 6.64388 3.31918 6.03665 3.31918 5.29584H2.48584C2.48584 6.50428 3.47367 7.47722 4.68393 7.47722V6.64388ZM3.31918 5.29584C3.31918 4.55504 3.92649 3.94781 4.68393 3.94781V3.11447C3.47367 3.11447 2.48584 4.08741 2.48584 5.29584H3.31918ZM5.96526 3.3689L4.39069 4.92869L4.97716 5.52072L6.55173 3.96093L5.96526 3.3689ZM8.32786 2.27708L6.91075 3.68089L7.49722 4.27292L8.91433 2.8691L8.32786 2.27708ZM6.23757 3.02508L7.65468 1.62127L7.06821 1.02924L5.6511 2.43306L6.23757 3.02508ZM7.33463 3.58125L6.38989 3.26929L6.1286 4.0606L7.07334 4.37256L7.33463 3.58125ZM6.65416 3.53206L6.33924 2.59619L5.54942 2.86195L5.86434 3.79783L6.65416 3.53206ZM6.94904 1.38473L7.1065 2.47658L7.9313 2.35764L7.77384 1.26578L6.94904 1.38473ZM7.46051 2.82967L8.56271 2.98565L8.67948 2.16054L7.57728 2.00456L7.46051 2.82967Z"
                      fill="#1E3A8A"
                    />
                  </svg>
                  <span className="text-xs">Deadline:</span>
                  <span>1 Maret 2025, 23:59 WIB</span>
                </div>
              </div>
            </div>
            <div className="w-1/4 flex flex-col justify-between items-end">
              <span className="text-xs bg-[#327B1E]/15 text-[#327B1E] px-2 py-1">
                Sudah Dikumpulkan
              </span>
              <button className="w-24 py-1 px-2 bg-[#1E3A8A] text-white rounded-[8px]">
                Buka <span>&gt;</span>
              </button>
            </div>
          </div>
        </section>

        {/* Kehadiran */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Persentase Kehadiran */}
          <div className="col-span-2 order-1 lg:order-2">
            <div className="">
              <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M6.96484 16.9641H2.96484C1.86026 16.9641 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
                    stroke="white"
                    stroke-width="1.66667"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                Persentase Kehadiran
              </h3>
              <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
                <AttendanceChart
                  data={attendanceData.data}
                  labels={attendanceData.labels}
                  colors={attendanceData.colors}
                />
              </div>
            </div>
          </div>
          {/* Kehadiran List */}
          <div className="col-span-1 order-2 lg:order-1 lg:col-span-3 flex flex-col gap-4">
            {/* Kehadiran List item */}
            <div className="w-full flex flex-row justify-between border p-4 rounded-[12px]">
              <div className="flex flex-row gap-2 w-3/4">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-row gap-2 items-center font-bold">
                    <p>Pertemuan ke-1</p>
                  </div>
                  <p className="text-sm">
                    25 Februari 2025 | 08:00 - 09:00 WIB
                  </p>
                  <div className="flex flex-row gap-1 items-center rounded-[6px] text-xs">
                    <span className="px-4 rounded-full text-xs bg-[#888888]/15 text-[#888888]">
                      Belum Absen
                    </span>
                    <span>Waktu kehadiran: -</span>
                  </div>
                </div>
              </div>
              <div className="w-1/4 flex flex-col justify-end items-end  ">
                <button className=" py-1 px-4 bg-[#FFC150] text-white rounded-[8px]">
                  Ajukan Izin
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Pengumuman */}
        <section>
          {/* List Pengumuman */}
          <div className="flex flex-col gap-2">
            {/* Pengumuman Item */}
            <div className="flex flex-col gap-2 border-b p-4">
              <p className="text-[#1E3A8A] font-bold text-sm">
                Ini Judul Pengumumannya
              </p>
              <p className="text-sm">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis
                sodales Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                Duis sodales
              </p>
              <div className="flex flex-row text-xs text-[#888888] gap-4">
                <span className="flex flex-row gap-2">
                  Oleh
                  <span className="font-bold">Adhitya Nugraha S.Kom, M.CS</span>
                </span>
                <span>25 Februari 2025 13:45 WIB</span>
              </div>
            </div>
            {/* Pengumuman Item */}
            <div className="flex flex-col gap-2 border-b p-4">
              <p className="text-[#1E3A8A] font-bold text-sm">
                Ini Judul Pengumumannya
              </p>
              <p className="text-sm">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis
                sodales Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                Duis sodales
              </p>
              <div className="flex flex-row text-xs text-[#888888] gap-4">
                <span className="flex flex-row gap-2">
                  Oleh
                  <span className="font-bold">Adhitya Nugraha S.Kom, M.CS</span>
                </span>
                <span>25 Februari 2025 13:45 WIB</span>
              </div>
            </div>
            {/* Pengumuman Item */}
            <div className="flex flex-col gap-2 border-b p-4">
              <p className="text-[#1E3A8A] font-bold text-sm">
                Ini Judul Pengumumannya
              </p>
              <p className="text-sm">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis
                sodales Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                Duis sodales
              </p>
              <div className="flex flex-row text-xs text-[#888888] gap-4">
                <span className="flex flex-row gap-2">
                  Oleh
                  <span className="font-bold">Adhitya Nugraha S.Kom, M.CS</span>
                </span>
                <span>25 Februari 2025 13:45 WIB</span>
              </div>
            </div>
          </div>
        </section>

        {/* Partisipan */}
        <section className="flex flex-col gap-4">
          {/* Pengajar */}
          <div>
            <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.40088 18.3344C4.86205 17.8179 7.02193 15.4411 7.65488 15.4411H14.3473C15.2645 15.4411 17.1369 17.4113 17.6009 18.1058M20.6009 11.1344C20.6009 16.4364 16.3028 20.7344 11.0009 20.7344C5.69894 20.7344 1.40088 16.4364 1.40088 11.1344C1.40088 5.83249 5.69894 1.53442 11.0009 1.53442C16.3028 1.53442 20.6009 5.83249 20.6009 11.1344ZM14.4397 7.86238C14.4397 6.03087 12.8936 4.53442 11.0012 4.53442C9.10879 4.53442 7.56262 6.03087 7.56262 7.86238C7.56262 9.69389 9.10879 11.1903 11.0012 11.1903C12.8935 11.1903 14.4397 9.69389 14.4397 7.86238Z"
                  stroke="white"
                  stroke-width="2"
                />
              </svg>
              Pengajar
            </h3>
            <div className="grid grid-cols-3 p-2 border rounded-b-[12px] rounded-tr-[12px]">
              {/* Pengajar Item */}
              <div className="flex flex-row gap-2">
                <img
                  className="aspect-square w-16 h-16 rounded-[8px]"
                  src="https://picsum.photos/seed/picsum/200/300"
                  alt=""
                />
                <div className="flex flex-col gap-1">
                  <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                  <p className="text-sm">A11.2022.14797</p>
                  <p className="text-[#1E3A8A] text-sm">Dosen Pengampu</p>
                </div>
              </div>
              {/* Pengajar Item */}
              <div className="flex flex-row gap-2">
                <img
                  className="aspect-square w-16 h-16 rounded-[8px]"
                  src="https://picsum.photos/seed/picsum/200/300"
                  alt=""
                />
                <div className="flex flex-col gap-1">
                  <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                  <p className="text-sm">A11.2022.14797</p>
                  <p className="text-[#1E3A8A] text-sm">Dosen Pengampu</p>
                </div>
              </div>
              {/* Pengajar Item */}
              <div className="flex flex-row gap-2">
                <img
                  className="aspect-square w-16 h-16 rounded-[8px]"
                  src="https://picsum.photos/seed/picsum/200/300"
                  alt=""
                />
                <div className="flex flex-col gap-1">
                  <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                  <p className="text-sm">A11.2022.14797</p>
                  <p className="text-[#1E3A8A] text-sm">Dosen Pengampu</p>
                </div>
              </div>
            </div>
          </div>
          {/* Mahasiswa */}
          <div>
            <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.40088 18.3344C4.86205 17.8179 7.02193 15.4411 7.65488 15.4411H14.3473C15.2645 15.4411 17.1369 17.4113 17.6009 18.1058M20.6009 11.1344C20.6009 16.4364 16.3028 20.7344 11.0009 20.7344C5.69894 20.7344 1.40088 16.4364 1.40088 11.1344C1.40088 5.83249 5.69894 1.53442 11.0009 1.53442C16.3028 1.53442 20.6009 5.83249 20.6009 11.1344ZM14.4397 7.86238C14.4397 6.03087 12.8936 4.53442 11.0012 4.53442C9.10879 4.53442 7.56262 6.03087 7.56262 7.86238C7.56262 9.69389 9.10879 11.1903 11.0012 11.1903C12.8935 11.1903 14.4397 9.69389 14.4397 7.86238Z"
                  stroke="white"
                  stroke-width="2"
                />
              </svg>
              Mahasiswa
            </h3>
            <div className="border rounded-b-[12px] rounded-tr-[12px] p-2">
              <div className="grid grid-cols-3 gap-4">
                {/* Mahasiswa Item */}
                <div className="flex flex-row gap-2">
                  <img
                    className="aspect-square w-12 h-12 rounded-[8px]"
                    src="https://picsum.photos/seed/picsum/200/300"
                    alt=""
                  />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                    <p className="text-sm">A11.2022.14797</p>
                  </div>
                </div>
                {/* Mahasiswa Item */}
                <div className="flex flex-row gap-2">
                  <img
                    className="aspect-square w-12 h-12 rounded-[8px]"
                    src="https://picsum.photos/seed/picsum/200/300"
                    alt=""
                  />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                    <p className="text-sm">A11.2022.14797</p>
                  </div>
                </div>
                {/* Mahasiswa Item */}
                <div className="flex flex-row gap-2">
                  <img
                    className="aspect-square w-12 h-12 rounded-[8px]"
                    src="https://picsum.photos/seed/picsum/200/300"
                    alt=""
                  />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                    <p className="text-sm">A11.2022.14797</p>
                  </div>
                </div>
                {/* Mahasiswa Item */}
                <div className="flex flex-row gap-2">
                  <img
                    className="aspect-square w-12 h-12 rounded-[8px]"
                    src="https://picsum.photos/seed/picsum/200/300"
                    alt=""
                  />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                    <p className="text-sm">A11.2022.14797</p>
                  </div>
                </div>
                {/* Mahasiswa Item */}
                <div className="flex flex-row gap-2">
                  <img
                    className="aspect-square w-12 h-12 rounded-[8px]"
                    src="https://picsum.photos/seed/picsum/200/300"
                    alt=""
                  />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                    <p className="text-sm">A11.2022.14797</p>
                  </div>
                </div>
                {/* Mahasiswa Item */}
                <div className="flex flex-row gap-2">
                  <img
                    className="aspect-square w-12 h-12 rounded-[8px]"
                    src="https://picsum.photos/seed/picsum/200/300"
                    alt=""
                  />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                    <p className="text-sm">A11.2022.14797</p>
                  </div>
                </div>
                {/* Mahasiswa Item */}
                <div className="flex flex-row gap-2">
                  <img
                    className="aspect-square w-12 h-12 rounded-[8px]"
                    src="https://picsum.photos/seed/picsum/200/300"
                    alt=""
                  />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm">NURUDIN WAFIQ MUSTAQIM</p>
                    <p className="text-sm">A11.2022.14797</p>
                  </div>
                </div>
              </div>
              {/* Paginate */}
              <div className="flex flex-row gap-2 justify-end">
                <button className="text-xs py-2 px-4 border rounded-[8px]">
                  &lt; Back
                </button>
                <button className="text-xs py-2 px-3 border rounded-[8px] bg-[#1E3A8A] text-white font-bold">
                  1
                </button>
                <button className="text-xs py-2 px-3 border rounded-[8px]">
                  2
                </button>
                <button className="text-xs py-2 px-3 border rounded-[8px]">
                  3
                </button>
                <button className="text-xs py-2 px-4 border rounded-[8px]">
                  Next &gt;
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default StudentClassroomPage;
