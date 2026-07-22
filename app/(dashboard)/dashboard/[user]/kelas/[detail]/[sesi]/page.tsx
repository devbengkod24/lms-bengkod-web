"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useRef, useState } from "react";
import Modal from "@/app/component/general/Modal";
import Keterangan from "@/app/component/general/Keterangan";
import { detailSesi, Student } from "@/app/interface/DetailSesi";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import {
  getDetailQrSession,
  getGenerateQr,
  postManualPresence,
} from "@/app/api/presensi";
import { postUpdateStatusAbsence } from "@/app/api/absence";
import { getRole } from "@/app/api/general";
import SkeletonSesiKelas from "@/app/component/skleton/SkeletonSesiKelas";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const DetailKelasPageSesi = () => {
  const params = useParams();
  const sesi = params.sesi;

  const access_token = Cookies.get("access_token");
  let role_user = Cookies.get("user_role");
  if (role_user === "superadmin") role_user = "admin";

  const [qrText, setQrText] = useState<string>("");
  const [countdown, setCountdown] = useState<number>(60);
  const generateIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [detailClassRoom, setDetailClassRoom] = useState<detailSesi>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [keterangan, setKeterangan] = useState("");
  const [selectedIdClassroom, setSelectedIdClassroom] = useState<number | null>(null);
  const [selectedIdAbsence, setSelectedIdAbsence] = useState<number | null>(null);
  const [approvalAction, setApprovalAction] = useState<"approve" | "reject" | null>(null);
  const [isKetModalOpen, setIsKetModalOpen] = useState(false);
  const [user, setUser] = useState<{ role: string | null }>({ role: null });

  // ── role ──
  useEffect(() => {
    getRole()
      .then((res) => {
        if (res?.data?.role) setUser({ role: res.data.role });
      })
      .catch(() => setError("Failed to fetch user role."))
      .finally(() => setLoading(false));
  }, []);

  // ── session ──
  const fetchDetailSession = useCallback(async () => {
    try {
      if (typeof sesi !== "string") throw new Error("sesi harus string");
      const res = await getDetailQrSession(parseInt(sesi), role_user);
      setDetailClassRoom(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sesi, role_user]);

  useEffect(() => {
    if (sesi === "preview") {
      const sp = new URLSearchParams(window.location.search);
      const idClassroom = sp.get("idClassroom") || "";
      const idAssignment = sp.get("idAssignment") || "new";
      window.location.href = `/dashboard/${role_user}/kelas/${idClassroom}/tugas/preview?idClassroom=${idClassroom}&idAssignment=${idAssignment}`;
      return;
    }
    if (sesi?.length > 0) fetchDetailSession();
  }, [sesi, fetchDetailSession]);

  // ── QR interval ──
  useEffect(() => {
    if (!qrText) return;
    if (countdownIntervalRef.current || generateIntervalRef.current) return;
    setCountdown(60);

    countdownIntervalRef.current = setInterval(() => {
      setCountdown((p) => (p <= 1 ? 60 : p - 1));
    }, 1000);

    generateIntervalRef.current = setInterval(() => {
      generateRandomText();
    }, 60000);

    return () => {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
      clearInterval(generateIntervalRef.current);
      generateIntervalRef.current = null;
    };
  }, [qrText]);

  const generateRandomText = async () => {
    try {
      if (typeof sesi !== "string") throw new Error("sesi harus string");
      const res = await getGenerateQr(sesi, role_user);
      setQrText(res.data.presence.qr_code);
    } catch (err) {
      console.error("Error generating QR:", err);
    }
  };

  const stopQr = () => {
    clearInterval(countdownIntervalRef.current);
    countdownIntervalRef.current = null;
    clearInterval(generateIntervalRef.current);
    generateIntervalRef.current = null;
    setQrText("");
    setCountdown(60);
  };

  const handleSaveStatus = async (student: Student, isAttend: boolean) => {
    try {
      await postManualPresence(Number(sesi), student, isAttend, role_user);
      fetchDetailSession();
    } catch (err) {
      console.error("Gagal memperbarui data", err);
    }
  };

  const openModalForApproval = (idClassroom: number, idAbsence: number) => {
    setSelectedIdClassroom(idClassroom);
    setSelectedIdAbsence(idAbsence);
    setApprovalAction("approve");
    setIsKetModalOpen(true);
  };

  const openModalForRejection = (idClassroom: number, idAbsence: number) => {
    setSelectedIdClassroom(idClassroom);
    setSelectedIdAbsence(idAbsence);
    setApprovalAction("reject");
    setIsKetModalOpen(true);
  };

  const handleSaveKeterangan = async () => {
    if (!selectedIdClassroom || !selectedIdAbsence || !approvalAction) return;
    const status = approvalAction === "approve" ? 2 : 3;
    const actionText = approvalAction === "approve" ? "Diterima" : "Ditolak";
    try {
      const response = await postUpdateStatusAbsence(
        selectedIdClassroom,
        selectedIdAbsence,
        status,
        keterangan,
        user.role
      );
      toast.success(getApiSuccessMessage(response, `Absen Mahasiswa ${actionText}`));
      fetchDetailSession();
      setIsKetModalOpen(false);
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, `Gagal: ${actionText}`));
    }
  };

  if (loading) return <SkeletonSesiKelas />;
  if (error) return <span>Error: {error}</span>;
  if (!detailClassRoom) return <span>Data tidak tersedia</span>;

  const presentCount = detailClassRoom.students.filter((s) => s.is_present).length;
  const totalCount = detailClassRoom.presence.student_count;
  const izinDiterimaCount = detailClassRoom.absence_students.filter(
    (s) => s.approve_status === 2
  ).length;
  const presentPct = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  const now = new Date();
  const wibDate = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const today = wibDate.toISOString().split("T")[0];
  const isDateMatching = detailClassRoom.presence.presence_date === today;

  return (
    <>
      {/* ── HERO ── */}
      <div
        className="relative rounded-2xl overflow-hidden mb-5 px-8 py-7 flex items-center justify-between"
        style={{
          background: "linear-gradient(110deg, #1B2F6E 0%, #2A4FC0 60%, #3B63E0 100%)",
        }}
      >
        {/* blobs */}
        <div
          style={{
            position: "absolute",
            right: "-40px",
            top: "-40px",
            width: "200px",
            height: "200px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "80px",
            bottom: "-60px",
            width: "150px",
            height: "150px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.04)",
            pointerEvents: "none",
          }}
        />

        <div className="flex items-center gap-4 relative z-10">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl text-white"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="28px" viewBox="0 0 24 24" width="28px" fill="white">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase mb-1 text-white/60">
              Absensi Kelas
            </p>
            <h1 className="text-xl font-bold text-white leading-tight">
              {detailClassRoom.presence.classroom_name}
            </h1>
            <p className="text-sm mt-0.5 text-white/55">
              {detailClassRoom.presence.lecture.name}
            </p>
          </div>
        </div>

        <div
          className="relative z-10 flex items-center gap-2 px-5 py-2 rounded-full text-white text-sm font-medium"
          style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="white">
            <path d="M0 0h24v24H0V0z" fill="none" />
            <path d="M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z" />
          </svg>
          Pertemuan {detailClassRoom.presence.week}
        </div>
      </div>

      {/* ── STAT CARDS ── */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          {
            color: "blue", num: totalCount, label: "Total Mahasiswa", pill: "Kelas aktif",
            pillClass: "bg-[#EEF0F8] text-[#7A85A3]",
            icon: <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />,
            topGrad: "from-blue-600 to-cyan-400", iconBg: "bg-blue-50 text-blue-600",
          },
          {
            color: "green", num: presentCount, label: "Hadir",
            pill: `${presentPct}%`,
            pillClass: presentPct >= 80 ? "bg-green-100 text-green-800" : presentPct >= 50 ? "bg-[#EEF0F8] text-[#7A85A3]" : "bg-red-100 text-red-800",
            icon: <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />,
            topGrad: "from-green-500 to-emerald-400", iconBg: "bg-green-50 text-green-600",
          },
          {
            color: "amber", num: izinDiterimaCount, label: "Izin Diterima",
            pill: izinDiterimaCount === 0 ? "0%" : `${Math.round((izinDiterimaCount / totalCount) * 100)}%`,
            pillClass: "bg-red-100 text-red-800",
            icon: <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />,
            topGrad: "from-amber-500 to-yellow-400", iconBg: "bg-amber-50 text-amber-600",
          },
        ].map((s) => (
          <div key={s.label} className="relative bg-white rounded-2xl border border-[#E2E8FF] p-5 flex items-center gap-4 overflow-hidden hover:-translate-y-1 transition-transform duration-200 shadow-sm">
            <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${s.topGrad}`} />
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${s.iconBg}`}>
              <svg xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 0 24 24" width="22px" fill="currentColor">
                <path d="M0 0h24v24H0V0z" fill="none" />
                {s.icon}
              </svg>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#1E2A4A] leading-none">{s.num}</p>
              <p className="text-xs text-[#7A85A3] mt-1">{s.label}</p>
              <span className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full mt-1.5 inline-block ${s.pillClass}`}>
                {s.pill}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ── CONTENT GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">

        {/* ── TABLE CARD ── */}
        <div className="bg-white rounded-2xl border border-[#E2E8FF] overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-[#E2E8FF] flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="#1D4ED8">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" />
            </svg>
            <span className="text-sm font-semibold text-[#1E2A4A]">Daftar Mahasiswa</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F7F9FF]">
                  <th className="px-5 py-3 text-left text-[10.5px] font-semibold text-[#7A85A3] uppercase tracking-wider w-12">No</th>
                  <th className="px-5 py-3 text-left text-[10.5px] font-semibold text-[#7A85A3] uppercase tracking-wider">Nama</th>
                  <th className="px-5 py-3 text-left text-[10.5px] font-semibold text-[#7A85A3] uppercase tracking-wider">NIM</th>
                  <th className="px-5 py-3 text-left text-[10.5px] font-semibold text-[#7A85A3] uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3 text-center text-[10.5px] font-semibold text-[#7A85A3] uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {detailClassRoom.students.map((mhs, index) => (
                  <tr key={mhs.id} className="border-t border-[#E2E8FF] hover:bg-[#F7F9FF] transition-colors">
                    <td className="px-5 py-3.5 text-xs text-[#7A85A3]">{index + 1}</td>
                    <td className="px-5 py-3.5 font-medium text-[#1E2A4A]">{mhs.name}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#7A85A3]">{mhs.identity_code}</td>
                    <td className="px-5 py-3.5">
                      {mhs.is_present ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-800">
                          <svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 0 24 24" width="12px" fill="currentColor">
                            <path d="M0 0h24v24H0V0z" fill="none"/><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                          </svg>
                          Hadir
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-red-100 text-red-800">
                          <svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 0 24 24" width="12px" fill="currentColor">
                            <path d="M0 0h24v24H0V0z" fill="none"/><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                          </svg>
                          Tidak Hadir
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleSaveStatus(mhs, true)}
                          disabled={mhs.is_present}
                          title="Tandai Hadir"
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-150
                            ${mhs.is_present
                              ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                              : "bg-green-100 text-green-600 hover:bg-green-500 hover:text-white hover:scale-110 hover:shadow-lg hover:shadow-green-200"}`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="currentColor">
                            <path d="M0 0h24v24H0V0z" fill="none"/>
                            <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleSaveStatus(mhs, false)}
                          disabled={!mhs.is_present}
                          title="Batalkan Kehadiran"
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-150
                            ${!mhs.is_present
                              ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                              : "bg-red-100 text-red-500 hover:bg-red-500 hover:text-white hover:scale-110 hover:shadow-lg hover:shadow-red-200"}`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="currentColor">
                            <path d="M0 0h24v24H0V0z" fill="none"/>
                            <path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* progress bar */}
          <div className="px-5 py-4 border-t border-[#E2E8FF]">
            <div className="flex justify-between text-xs text-[#7A85A3] mb-2">
              <span>Kehadiran sesi ini</span>
              <strong className="text-blue-600 font-semibold">
                {presentCount} / {totalCount} hadir ({presentPct}%)
              </strong>
            </div>
            <div className="h-2 bg-[#EEF0F8] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${presentPct}%`,
                  background: "linear-gradient(90deg, #1D4ED8, #06B6D4)",
                }}
              />
            </div>
          </div>
        </div>

        {/* ── SIDEBAR ── */}
        <div className="flex flex-col gap-4">

          {/* QR Card */}
          <div className="bg-white rounded-2xl border border-[#E2E8FF] overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-[#E2E8FF] flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="#1D4ED8">
                <path d="M0 0h24v24H0V0z" fill="none"/>
                <path d="M3 11h8V3H3v8zm2-6h4v4H5V5zM3 21h8v-8H3v8zm2-6h4v4H5v-4zm8-12v8h8V3h-8zm6 6h-4V5h4v4zm-5.99 4h2v2h-2zm2 2h2v2h-2zm-2 2h2v2h-2zm4 0h2v2h-2zm2 2h2v2h-2zm-4 0h2v2h-2zm2-6h2v2h-2zm2 2h2v2h-2z"/>
              </svg>
              <span className="text-sm font-semibold text-[#1E2A4A]">QR Code Absensi</span>
            </div>
            <div className="p-4">
              {/* QR box */}
              <div className={`rounded-xl mb-3 flex flex-col items-center justify-center min-h-[180px] transition-all duration-200
                ${qrText
                  ? "bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 p-4"
                  : "bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-dashed border-[#C7D7FF]"}`}>
                {qrText ? (
                  <>
                    <QRCodeSVG value={qrText} size={140} />
                    <p className="text-xs text-green-700 font-medium mt-3 text-center">
                      Refresh dalam {countdown} detik
                    </p>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" height="44px" viewBox="0 0 24 24" width="44px" fill="#C7D7FF" className="mb-2">
                      <path d="M0 0h24v24H0V0z" fill="none"/>
                      <path d="M3 11h8V3H3v8zm2-6h4v4H5V5zM3 21h8v-8H3v8zm2-6h4v4H5v-4zm8-12v8h8V3h-8zm6 6h-4V5h4v4zm-5.99 4h2v2h-2zm2 2h2v2h-2zm-2 2h2v2h-2zm4 0h2v2h-2zm2 2h2v2h-2zm-4 0h2v2h-2zm2-6h2v2h-2zm2 2h2v2h-2z"/>
                    </svg>
                    <p className="text-xs text-[#7A85A3] text-center">QR Code belum dihasilkan</p>
                  </>
                )}
              </div>

              {/* Generate / Stop btn */}
              {!qrText ? (
                <button
                  onClick={isDateMatching ? generateRandomText : undefined}
                  disabled={!isDateMatching}
                  className={`w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all duration-150 mb-2
                    ${isDateMatching
                      ? "text-white shadow-lg shadow-blue-200 hover:-translate-y-0.5 hover:shadow-blue-300"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}
                  style={isDateMatching ? { background: "linear-gradient(135deg, #1D4ED8, #185FA5)" } : {}}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" height="17px" viewBox="0 0 24 24" width="17px" fill="currentColor">
                    <path d="M0 0h24v24H0V0z" fill="none"/>
                    <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
                  </svg>
                  {isDateMatching ? "Generate QR Code" : "Terkunci"}
                </button>
              ) : (
                <button
                  onClick={stopQr}
                  className="w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 mb-2 bg-red-50 text-red-600 border border-red-200 hover:bg-red-500 hover:text-white transition-all duration-150"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" height="17px" viewBox="0 0 24 24" width="17px" fill="currentColor">
                    <path d="M0 0h24v24H0V0z" fill="none"/>
                    <path d="M6 6h12v12H6z"/>
                  </svg>
                  Stop QR
                </button>
              )}
            </div>
          </div>

          {/* Izin Card */}
          <div className="bg-white rounded-2xl border border-[#E2E8FF] overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-[#E2E8FF] flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="#1D4ED8">
                <path d="M0 0h24v24H0V0z" fill="none"/>
                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
              </svg>
              <span className="text-sm font-semibold text-[#1E2A4A]">Daftar Izin</span>
            </div>

            {detailClassRoom.absence_students.length === 0 ? (
              <div className="py-8 flex flex-col items-center text-center px-4">
                <svg xmlns="http://www.w3.org/2000/svg" height="32px" viewBox="0 0 24 24" width="32px" fill="#C7D7FF" className="mb-2">
                  <path d="M0 0h24v24H0V0z" fill="none"/>
                  <path d="M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/>
                </svg>
                <p className="text-xs text-[#7A85A3]">Belum ada pengajuan izin</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8FF]">
                {detailClassRoom.absence_students.map((absen) => (
                  <div key={absen.id} className="p-4 flex items-start gap-3">
                    {/* avatar */}
                    <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                      {absen.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#1E2A4A] truncate">{absen.name}</p>
                      <p className="text-[11px] text-[#7A85A3] mb-1.5">{absen.identity_code}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {absen.approve_status === 2 ? (
                          <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-green-100 text-green-800">Diterima</span>
                        ) : absen.approve_status === 3 ? (
                          <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-red-100 text-red-800">Ditolak</span>
                        ) : (
                          <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">Menunggu</span>
                        )}
                        {absen.attachment && (
                          <Link href={absen.attachment} target="_blank"
                            className="text-[10.5px] text-blue-600 underline">
                            Lihat file
                          </Link>
                        )}
                      </div>
                      <div className="flex gap-1.5 mt-2">
                        <button
                          onClick={() => openModalForApproval(Number(sesi), absen.id)}
                          title="Terima"
                          className="w-7 h-7 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-500 hover:text-white hover:scale-110 transition-all"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" fill="currentColor">
                            <path d="M0 0h24v24H0V0z" fill="none"/>
                            <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                          </svg>
                        </button>
                        <button
                          onClick={() => openModalForRejection(Number(sesi), absen.id)}
                          title="Tolak"
                          className="w-7 h-7 rounded-full bg-red-100 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white hover:scale-110 transition-all"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" fill="currentColor">
                            <path d="M0 0h24v24H0V0z" fill="none"/>
                            <path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal title="Keterangan" isOpen={isKetModalOpen} onClose={() => setIsKetModalOpen(false)}>
        <Keterangan setKeterangan={setKeterangan} onSave={handleSaveKeterangan} />
      </Modal>

      <ToastContainer />
    </>
  );
};

export default DetailKelasPageSesi;